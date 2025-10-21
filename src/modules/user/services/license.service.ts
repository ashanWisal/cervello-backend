import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LicenseEntity } from '../entities/license.entity';
import { CreateLicenseDto } from '../dto/create-license.dto';
import { User } from '../entities/user.entity';
import { UpdateDriverLicenseDto } from '@modules/driver/dtos/update-driver-license.dto';

@Injectable()
export class LicenseService {
  constructor(
    @InjectRepository(LicenseEntity)
    private readonly licenseRepository: Repository<LicenseEntity>,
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

  /**
   * Soft delete a license
   */
  async softDelete(id: number): Promise<void> {
    const license = await this.findById(id);
    if (!license) {
      throw new BadRequestException(`License with ID ${id} not found`);
    }
    await this.licenseRepository.softDelete(id);
  }

  /**
   * Bulk create or update licenses for a user
   * This method handles the create/update/delete logic efficiently
   * Similar to syncUserExperiences in EmploymentExperienceService
   */
  async syncUserLicenses(
    userId: number,
    licenses: UpdateDriverLicenseDto[],
  ): Promise<LicenseEntity[]> {
    // Get existing licenses for this user
    const existingLicenses = await this.findByUserId(userId);
    const existingIds = existingLicenses.map((lic) => lic.id);
    const incomingIds = licenses.filter((lic) => lic.id).map((lic) => lic.id);

    // Delete licenses that are no longer in the incoming data
    const toDelete = existingIds.filter((id) => !incomingIds.includes(id));
    for (const id of toDelete) {
      await this.softDelete(id);
    }

    // Create or update licenses
    const savedLicenses: LicenseEntity[] = [];
    for (const licDto of licenses) {
      // Process license_expiry_date if present
      const processedLicenseData: any = { ...licDto };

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

      if (licDto.id) {
        // Update existing
        const existing = existingLicenses.find((l) => l.id === licDto.id);
        if (existing && existing.user_id === userId) {
          const updated = await this.update(licDto.id, processedLicenseData);
          savedLicenses.push(updated);
        }
      } else {
        // Create new - get user object first
        const user = await this.licenseRepository.manager.findOne(User, {
          where: { id: userId },
        });

        if (!user) {
          throw new BadRequestException(`User with ID ${userId} not found`);
        }

        const created = await this.create(
          {
            ...processedLicenseData,
            user_id: userId,
          } as CreateLicenseDto,
          user,
        );
        savedLicenses.push(created);
      }
    }

    return savedLicenses;
  }
}
