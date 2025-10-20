import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LicenseEntity } from '../entities/license.entity';
import { CreateLicenseDto } from '../dto/create-license.dto';
import { User } from '../entities/user.entity';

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
}
