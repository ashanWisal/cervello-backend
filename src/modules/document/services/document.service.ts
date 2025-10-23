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
        documentable_type:
          documentableType === 'DriverFiles' ? meta.field : documentableType,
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

  // Create a document entity for chat uploads
  async createDocumentEntity(
    type: DocumentTypeEnum,
    name: string,
    path: string,
    documentableId: number,
    documentableType: string,
    userId: number,
    description?: string,
  ): Promise<DocumentEntity> {
    const document = this.documentRepository.create({
      type,
      name,
      path,
      documentable_id: documentableId,
      documentable_type: documentableType,
      user_id: userId,
      description,
    });

    return await this.documentRepository.save(document);
  }

  // Upload and save a single file for chat documents
  async uploadAndSaveChatDocument(
    file: Express.Multer.File,
    type: DocumentTypeEnum,
    documentableId: number,
    documentableType: string,
    userId: number,
    description?: string,
  ): Promise<{ document: DocumentEntity; url: string }> {
    // Upload file to S3
    const documentUrl = await this.s3Service.uploadFile(file, 'chat-documents');

    // Create document entity
    const document = await this.createDocumentEntity(
      type,
      type, // Use document type as name
      documentUrl,
      documentableId,
      documentableType,
      userId,
      description,
    );

    return { document, url: documentUrl };
  }
  async cleanupDocuments(driverId: number, newFiles: string[]): Promise<void> {
    try {
      if (newFiles.length === 0) return;

      const query = this.documentRepository
        .createQueryBuilder('document')
        .select('document.id')
        .where('document.documentable_id = :driverId', { driverId })
        .andWhere('document.documentable_type IN (:...newFiles)', { newFiles });

      const documentIds = await query.getRawMany();

      const ids = documentIds.map((row) => row.document_id ?? row.id);

      if (ids.length === 0) return;

      await this.documentRepository.delete(ids);
    } catch (error) {
      console.error('Failed to cleanup documents:', error);
    }
  }
}
