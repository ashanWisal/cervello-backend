import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LicenseEntity } from '../entities/license.entity';
import { CreateLicenseDto } from '../dto/create-license.dto';
import { User } from '../entities/user.entity';
import { TableAlias } from '@database/enums/table-alias.enum';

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
    return await this.licenseRepository
      .createQueryBuilder(TableAlias.LICENSE)
      .where(`${TableAlias.LICENSE}.user_id = :userId`, { userId })
      .getMany();
  }

  async findById(id: number): Promise<LicenseEntity | null> {
    return await this.licenseRepository
      .createQueryBuilder(TableAlias.LICENSE)
      .leftJoinAndSelect(`${TableAlias.LICENSE}.user`, 'user')
      .where(`${TableAlias.LICENSE}.id = :id`, { id })
      .getOne();
  }

  async update(
    licenseId: number,
    updateData: Partial<LicenseEntity>,
  ): Promise<LicenseEntity> {
    await this.licenseRepository.update(licenseId, updateData);
    return await this.findById(licenseId);
  }

  async findOneByUserId(userId: number): Promise<LicenseEntity | null> {
    return await this.licenseRepository
      .createQueryBuilder(TableAlias.LICENSE)
      .leftJoinAndSelect(`${TableAlias.LICENSE}.user`, 'user')
      .where(`${TableAlias.LICENSE}.user_id = :userId`, { userId })
      .getOne();
  }

  async softDelete(id: number): Promise<void> {
    const license = await this.findById(id);
    if (!license) {
      throw new BadRequestException(`License with ID ${id} not found`);
    }
    await this.licenseRepository.softDelete(id);
  }
}
