import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { LicenseEntity } from '../entities/license.entity';
import { CreateLicenseDto } from '../dto/create-license.dto';
import { User } from '../entities/user.entity';
import { UpdateDriverLicenseDto } from '@modules/driver/dtos/update-driver-license.dto';
import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';
import { DocumentEntity } from '@modules/document/entities/document.entity';
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';

@Injectable()
export class LicenseService {
  constructor(
    @InjectRepository(LicenseEntity)
    private readonly licenseRepository: Repository<LicenseEntity>,
    @InjectRepository(DocumentEntity)
    private readonly documentRepository: Repository<DocumentEntity>,
  ) {}

  async create(
    createLicenseDto: CreateLicenseDto,
    user: User,
  ): Promise<LicenseEntity> {
    const license = this.licenseRepository.create({
      ...createLicenseDto,
      user_id: user.id,
    });

    const savedLicense = await this.licenseRepository.save(license);
    return Array.isArray(savedLicense) ? savedLicense[0] : savedLicense;
  }

  async findByUserId(userId: number): Promise<LicenseEntity[]> {
    return await this.licenseRepository.find({
      where: { user_id: userId },
    });
  }

  async findById(id: number): Promise<LicenseEntity | null> {
    return await this.licenseRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async update(
    licenseId: number,
    updateData: Partial<LicenseEntity>,
  ): Promise<LicenseEntity> {
    await this.licenseRepository.update(licenseId, updateData);
    return await this.findById(licenseId);
  }

  async findOneByUserId(userId: number): Promise<LicenseEntity | null> {
    return await this.licenseRepository.findOne({
      where: { user_id: userId },
      relations: ['user'],
    });
  }

  async softDelete(id: number): Promise<void> {
    const license = await this.findById(id);
    if (!license) {
      throw new BadRequestException(`License with ID ${id} not found`);
    }
    await this.licenseRepository.softDelete(id);
  }

  private async cleanupLicenseDocuments(
    driverId: number,
    documentableTypes: DocumentTypeEnum[],
  ): Promise<void> {
    try {
      if (documentableTypes.length === 0) return;

      const query = this.documentRepository
        .createQueryBuilder('document')
        .select('document.id')
        .where('document.documentable_id = :driverId', { driverId })
        .andWhere(
          new Brackets((qb: SelectQueryBuilder<DocumentEntity>) => {
            documentableTypes.forEach((type, index) => {
              const paramName = `type${index}`;
              qb.orWhere(`document.documentable_type LIKE :${paramName}`, {
                [paramName]: `${type}%`,
              });
            });
          }),
        );

      const documentIds = await query.getRawMany();

      // Extract just the ID values (since getRawMany returns objects)
      const ids = documentIds.map((row) => row.document_id ?? row.id);

      if (ids.length === 0) return;

      await this.documentRepository.delete(ids);
    } catch (error) {
      console.error('Failed to cleanup license documents:', error);
    }
  }

  async syncUserLicenses(
    userId: number,
    licenses: UpdateDriverLicenseDto[],
    driverId?: number,
  ): Promise<LicenseEntity[]> {
    // Step 1: Delete all existing licenses for this user
    const existingLicenses = await this.findByUserId(userId);
    for (const existingLicense of existingLicenses) {
      await this.softDelete(existingLicense.id);
    }

    const licenseTypes = licenses.map((license) => license.license_type);
    const documentableTypes = licenseTypes.reduce((acc, licenseType) => {
      if (licenseType === LicenseTypeEnum.CDL) {
        acc.push(
          DocumentTypeEnum.CDL_LICENSE_FRONT_IMAGE,
          DocumentTypeEnum.CDL_LICENSE_BACK_IMAGE,
        );
      } else if (licenseType === LicenseTypeEnum.PERSONAL) {
        acc.push(
          DocumentTypeEnum.LICENSE_FRONT_IMAGE,
          DocumentTypeEnum.LICENSE_BACK_IMAGE,
        );
      }
      return acc;
    }, [] as DocumentTypeEnum[]);

    // Step 2: Clean up license-related documents if driverId is provided
    if (driverId) {
      await this.cleanupLicenseDocuments(driverId, documentableTypes);
    }

    // Step 3: Get user object for creating new licenses
    const user = await this.licenseRepository.manager.findOne(User, {
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException(`User with ID ${userId} not found`);
    }

    // Step 4: Create all new licenses from the incoming array
    const savedLicenses: LicenseEntity[] = [];
    for (const licDto of licenses) {
      // Process license_expiry_date if present
      const processedLicenseData: any = { ...licDto };

      // Remove id field as we're creating new licenses
      delete processedLicenseData.id;

      // Only process license_expiry_date if it has a valid value
      if (
        licDto?.license_expiry_date &&
        licDto.license_expiry_date !== 'null' &&
        licDto.license_expiry_date !== 'undefined' &&
        licDto.license_expiry_date !== ''
      ) {
        processedLicenseData.license_expiry_date = new Date(
          licDto.license_expiry_date,
        );
      } else {
        // Remove the field if it's invalid to prevent database issues
        delete processedLicenseData.license_expiry_date;
      }

      // Create new license
      const created = await this.create(
        {
          ...processedLicenseData,
          user_id: userId,
        } as CreateLicenseDto,
        user,
      );
      savedLicenses.push(created);
    }

    return savedLicenses;
  }
}
