import { TableAlias } from '@app/database/enums/table-alias.enum';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateJobDto } from './dtos/create-job.dto';
import { FindFilteredJobDto } from './dtos/find-filtered-jobs.dto';
import { UpdateJobDto } from './dtos/update-job.dto';
import { UpdateStatusDto } from './dtos/update-status.dto';
import { Job } from './entities/job.entity';

@Injectable()
export class JobService {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Job> {
    return this.jobRepository.createQueryBuilder(TableAlias.JOB);
  }

  async create(dto: CreateJobDto, user_id: number): Promise<Job> {
    try {
      dto.posted_by = user_id;
      const job = this.jobRepository.create(dto);
      return await this.jobRepository.save(job);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Job',
        error.message,
      );
    }
  }

  async findAll(dto: FindFilteredJobDto): Promise<Job[]> {
    const { status, posted_by } = dto;
    try {
      const query = this.queryBuilder().where(
        `${TableAlias.JOB}.deleted_at IS NULL`,
      );

      if (!!status) {
        query.andWhere(`${TableAlias.JOB}.status = :status`, {
          status,
        });
      }

      if (!!posted_by) {
        query.andWhere(`${TableAlias.JOB}.posted_by = :posted_by`, {
          posted_by,
        });
      }

      return await query.getMany();
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch jobs',
        error.message,
      );
    }
  }

  async findOne(id: number): Promise<Job> {
    try {
      const job = await this.queryBuilder().where('id = :id', { id }).getOne();
      if (!job) {
        throw new InternalServerErrorException('Job not found');
      }
      return job;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch job',
        error.message,
      );
    }
  }

  async update(id: number, dto: UpdateJobDto): Promise<Job> {
    try {
      await this.jobRepository.update(id, dto);
      return await this.findOne(id);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update job',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const job = await this.findOne(id);
      if (!job) {
        throw new InternalServerErrorException('Job not found');
      }
      await this.jobRepository.remove(job);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to delete job',
        error.message,
      );
    }
  }

  async updateJobStatus(id: number, status: UpdateStatusDto): Promise<Job> {
    try {
      const job = await this.findOne(id);
      if (!job) {
        throw new InternalServerErrorException('Job not found');
      }
      job.status = status.status;
      return await this.jobRepository.save(job);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update job status',
        error.message,
      );
    }
  }
}
