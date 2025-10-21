import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmploymentExperience } from '../entities/employment-experience.entity';
import { CreateEmploymentExperienceDto } from '../dto/create-employment-experience.dto';
import { UpdateEmploymentExperienceDto } from '../dto/update-employment-experience.dto';

@Injectable()
export class EmploymentExperienceService {
  constructor(
    @InjectRepository(EmploymentExperience)
    private readonly employmentExperienceRepository: Repository<EmploymentExperience>,
  ) {}

  /**
   * Create a new employment experience record
   */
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

  /**
   * Find all employment experiences for a user
   */
  async findByUserId(userId: number): Promise<EmploymentExperience[]> {
    return await this.employmentExperienceRepository.find({
      where: { user_id: userId },
      order: { start_date: 'DESC' },
    });
  }

  /**
   * Find a single employment experience by ID
   */
  async findById(id: number): Promise<EmploymentExperience | null> {
    return await this.employmentExperienceRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  /**
   * Update an existing employment experience
   */
  async update(
    experienceId: number,
    updateData: Partial<EmploymentExperience>,
  ): Promise<EmploymentExperience> {
    await this.employmentExperienceRepository.update(experienceId, updateData);
    return await this.findById(experienceId);
  }

  /**
   * Soft delete an employment experience
   */
  async softDelete(id: number): Promise<void> {
    const experience = await this.findById(id);
    if (!experience) {
      throw new BadRequestException(
        `Employment experience with ID ${id} not found`,
      );
    }
    await this.employmentExperienceRepository.softDelete(id);
  }

  /**
   * Bulk create or update employment experiences for a user
   * This method handles the create/update/delete logic efficiently
   */
  async syncUserExperiences(
    userId: number,
    experiences: UpdateEmploymentExperienceDto[],
  ): Promise<EmploymentExperience[]> {
    // Get existing experiences for this user
    const existingExperiences = await this.findByUserId(userId);
    const existingIds = existingExperiences.map((exp) => exp.id);
    const incomingIds = experiences
      .filter((exp) => exp.id)
      .map((exp) => exp.id);

    // Delete experiences that are no longer in the incoming data
    const toDelete = existingIds.filter((id) => !incomingIds.includes(id));
    for (const id of toDelete) {
      await this.softDelete(id);
    }

    // Create or update experiences
    const savedExperiences: EmploymentExperience[] = [];
    for (const expDto of experiences) {
      if (expDto.id) {
        // Update existing
        const existing = existingExperiences.find((e) => e.id === expDto.id);
        if (existing && existing.user_id === userId) {
          const updated = await this.update(expDto.id, {
            ...expDto,
            start_date: expDto.start_date
              ? new Date(expDto.start_date)
              : undefined,
            end_date: expDto.end_date ? new Date(expDto.end_date) : undefined,
          });
          savedExperiences.push(updated);
        }
      } else {
        // Create new
        const created = await this.create({
          ...expDto,
          user_id: userId,
          start_date: expDto.start_date
            ? new Date(expDto.start_date)
            : new Date(),
          end_date: expDto.end_date ? new Date(expDto.end_date) : undefined,
          is_present: expDto.is_present ?? false,
          position: expDto.position || '',
          employer: expDto.employer || '',
          country: expDto.country || '',
          city: expDto.city || '',
        });
        savedExperiences.push(created);
      }
    }

    return savedExperiences;
  }
}
