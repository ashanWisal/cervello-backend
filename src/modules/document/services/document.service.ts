import { TableAlias } from '@database/enums/table-alias.enum';
import { User } from '@modules/user/entities/user.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Documentable } from '../classes/documentable.interface';
import { UpsertDocumentDto } from '../dto/upsert-document.dto';
import { DocumentEntity } from '../entities/document.entity';
import { S3Service } from './s3.service';
import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';

@Injectable()
export class DocumentService {
  constructor(
    @InjectRepository(DocumentEntity)
    private readonly documentRepository: Repository<DocumentEntity>,
    private readonly s3Service: S3Service,
  ) {}

  private qb(params?: {
    user_id?: number;
    id?: number;
    documentable?: Documentable;
  }): SelectQueryBuilder<DocumentEntity> {
    const query = this.documentRepository.createQueryBuilder(
      TableAlias.DOCUMENT,
    );

    if (params?.user_id) {
      query.where('user_id = :user_id', { user_id: params.user_id });
    }
    if (params?.id) {
      query.andWhere('id = :id', { id: params.id });
    }
    if (params?.documentable) {
      query
        .andWhere('documentable_type = :documentableType', {
          documentableType: params.documentable.documentable_type,
        })
        .andWhere('documentable_id = :documentableId', {
          documentableId: params.documentable.documentable_id,
        });
    }

    return query;
  }

  async list(user_id: number, documentable: Documentable, withPath = false) {
    const documents = await this.qb({ user_id, documentable }).getMany();
    if (withPath) {
      documents.forEach(
        async (document) =>
          (document.path = await this.s3Service.getSignedUrl(document.path)),
      );
    }
    return documents;
  }

  async findByType(
    user_id: number,
    documentable: Documentable,
    type: DocumentTypeEnum,
    withPath = false,
  ) {
    const document = await this.qb({ user_id, documentable })
      .andWhere('document.type = :type', { type })
      .getOne();
    if (document && withPath) {
      document.path = await this.s3Service.getSignedUrl(document.path);
    }
    return document;
  }

  async getSignedUrl(user_id: number, id: number) {
    const document = await this.qb({ user_id, id }).getOne();

    if (!document) return null;

    document.path = await this.s3Service.getSignedUrl(document.path);
    return document;
  }

  async uploadAndSaveDocuments(
    files: Express.Multer.File[],
    metaRaw: string,
    user: User,
    documentableId: number,
    documentableType: string,
  ): Promise<void> {
    const documentsMeta = metaRaw ? JSON.parse(metaRaw) : [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const meta = documentsMeta[i];

      const s3Path = await this.s3Service.uploadFile(file);

      const document = this.documentRepository.create({
        type: meta?.type as DocumentTypeEnum,
        name: meta?.name || file.originalname,
        description: meta?.description,
        user,
        documentable_id: documentableId,
        documentable_type: documentableType,
        path: s3Path,
      });

      await this.documentRepository.save(document);
    }
  }

  async upsert(
    user_id: number,
    documentable: Documentable,
    type: DocumentTypeEnum,
    dto: UpsertDocumentDto,
  ): Promise<DocumentEntity | null> {
    let document = await this.findByType(user_id, documentable, type);

    if (!document) {
      document = new DocumentEntity();
      document.type = type;
      document.user = user_id ? new User(user_id) : undefined;
      document.documentable_id = documentable.documentable_id;
      document.documentable_type = documentable.documentable_type;
    }

    document.name = dto.name;
    document.description = dto.description;

    if (dto.file_base64 && dto.mime_type) {
      if (document.path) await this.s3Service.deleteObject(document.path);
      document.path = await this.s3Service.uploadBase64File(
        dto.file_base64,
        dto.mime_type,
      );
    } else if (!document.id) {
      return null;
    }

    return await this.documentRepository.save(document);
  }

  async remove(
    user_id: number,
    documentable: Documentable,
    type: DocumentTypeEnum,
  ) {
    const document = await this.qb({ user_id, documentable })
      .andWhere('document.type = :type', { type })
      .getOne();

    if (document) {
      await this.s3Service.deleteObject(document.path);
      await this.documentRepository.delete(document.id);
    }
  }

  async transformDocumentPaths(
    documents: DocumentEntity[],
  ): Promise<DocumentEntity[]> {
    for (const document of documents) {
      if (document.path && !document.path.startsWith('http')) {
        document.path = this.s3Service.getFullUrl(document.path);
      }
    }
    return documents;
  }

  getFullDocumentUrl(path: string): string {
    if (path && !path.startsWith('http')) {
      return this.s3Service.getFullUrl(path);
    }
    return path;
  }

  async queryDocuments(
    selectColumns?: string[],
    conditions: Record<string, any> = {},
    returnRaw: boolean = true,
  ): Promise<Partial<DocumentEntity>[]> {
    const query = this.documentRepository.createQueryBuilder('document');
    const hasSelectColumns = selectColumns?.length > 0;

    if (hasSelectColumns) {
      query.select(`document.${selectColumns[0]}`);
      for (let i = 1; i < selectColumns.length; i++) {
        query.addSelect(`document.${selectColumns[i]}`);
      }
    }

    const conditionParts: string[] = [];
    const params: Record<string, any> = {};
    let paramIndex = 0;

    for (const key in conditions) {
      if (!Object.prototype.hasOwnProperty.call(conditions, key)) continue;

      const value = conditions[key];
      if (value === undefined || value === null) continue;

      const paramKey = `p${paramIndex++}_${key.replace(/[.\-]/g, '_')}`;

      if (Array.isArray(value)) {
        if (value.length === 0) continue;
        conditionParts.push(`document.${key} IN (:...${paramKey})`);
        params[paramKey] = value;
      } else {
        conditionParts.push(`document.${key} = :${paramKey}`);
        params[paramKey] = value;
      }
    }

    if (conditionParts.length > 0) {
      query.where(conditionParts.join(' AND '), params);
    }

    return hasSelectColumns || returnRaw ? query.getRawMany() : query.getMany();
  }

  async cleanupDocuments(
    documentable_id: number,
    filesDescriptions: string[],
  ): Promise<void> {
    try {
      if (filesDescriptions.length === 0) return;

      // Query documents directly using query builder to avoid raw result issues
      const documents = await this.documentRepository
        .createQueryBuilder('document')
        .where('document.documentable_id = :documentable_id', {
          documentable_id,
        })
        .andWhere('document.description IN (:...filesDescriptions)', {
          filesDescriptions,
        })
        .getMany();

      if (documents.length === 0) return;

      // Delete database records only
      const ids = documents.map((doc) => doc.id);
      await this.documentRepository.delete(ids);
    } catch (error) {
      console.error('Failed to cleanup documents:', error);
    }
  }
}
