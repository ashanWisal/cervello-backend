import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmploymentExperience } from '../entities/employment-experience.entity';
import { TableAlias } from '@database/enums/table-alias.enum';
import { CreateEmploymentExperienceDto } from '../dto/create-employment-experience.dto';

@Injectable()
export class EmploymentExperienceService {
  constructor(
    @InjectRepository(EmploymentExperience)
    private readonly employmentExperienceRepository: Repository<EmploymentExperience>,
  ) {}

  async create(
    createDto: CreateEmploymentExperienceDto,
  ): Promise<EmploymentExperience> {
    const experience = this.employmentExperienceRepository.create(createDto);
    const savedExperience =
      await this.employmentExperienceRepository.save(experience);
    return Array.isArray(savedExperience)
      ? savedExperience[0]
      : savedExperience;
  }

  async findByUserId(userId: number): Promise<EmploymentExperience[]> {
    return await this.employmentExperienceRepository
      .createQueryBuilder(TableAlias.EMPLOYMENT_EXPERIENCE)
      .where(`${TableAlias.EMPLOYMENT_EXPERIENCE}.user_id = :userId`, {
        userId,
      })
      .orderBy(`${TableAlias.EMPLOYMENT_EXPERIENCE}.start_date`, 'DESC')
      .getMany();
  }

  async findById(id: number): Promise<EmploymentExperience | null> {
    return await this.employmentExperienceRepository
      .createQueryBuilder(TableAlias.EMPLOYMENT_EXPERIENCE)
      .leftJoinAndSelect(`${TableAlias.EMPLOYMENT_EXPERIENCE}.user`, 'user')
      .where(`${TableAlias.EMPLOYMENT_EXPERIENCE}.id = :id`, { id })
      .getOne();
  }

  async update(
    experienceId: number,
    updateData: Partial<EmploymentExperience>,
  ): Promise<EmploymentExperience> {
    await this.employmentExperienceRepository.update(experienceId, updateData);
    return await this.findById(experienceId);
  }

  async softDelete(id: number): Promise<void> {
    const experience = await this.findById(id);
    if (!experience) {
      throw new BadRequestException(
        `Employment experience with ID ${id} not found`,
      );
    }
    await this.employmentExperienceRepository.softDelete(id);
  }
}
