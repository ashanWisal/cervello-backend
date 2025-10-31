import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateJobDto } from '../dtos/create-job.dto';
import { FindFilteredJobDto } from '../dtos/find-filtered-jobs.dto';
import { UpdateJobDto } from '../dtos/update-job.dto';
import { UpdateStatusDto } from '../dtos/update-status.dto';
import { Job } from '../entities/job.entity';
import { JobApplicantService } from './job-applicant.service';
import { ApplicantService } from './applicant.service';
import { JobApplicantStatisticsDto } from '../dtos/job-applicant-statistics.dto';
import { JobApplicant } from '../entities/job-applicant.entity';
import { UserRoleEnum } from '../../user/enums/user-roles.enum';
import { DashboardQueryDto } from '@app/modules/admin/dto';

@Injectable()
export class JobService {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
    @InjectRepository(JobApplicant)
    private readonly jobApplicantRepository: Repository<JobApplicant>,

    @Inject(forwardRef(() => JobApplicantService))
    readonly jobApplicantService: JobApplicantService,
    readonly applicantService: ApplicantService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Job> {
    return this.jobRepository.createQueryBuilder(TableAlias.JOB);
  }

  private applicantQueryBuilder(): SelectQueryBuilder<JobApplicant> {
    return this.jobApplicantRepository.createQueryBuilder(
      TableAlias.JOB_APPLICANTS,
    );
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
    const { status, posted_by, region_id } = dto;
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.JOB}.user`, 'user')
      .where(`${TableAlias.JOB}.deleted_at IS NULL`);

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

    if (!!region_id) {
      query.andWhere('user.region_id = :region_id', {
        region_id,
      });
    }

    return await query.getMany();
  }

  async findOne(id: number): Promise<Job> {
    const job = await this.queryBuilder()
      .where(`${TableAlias.JOB}.id = :id`, { id })
      .getOne();
    if (!job) {
      throw new InternalServerErrorException('Job not found');
    }
    return job;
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
    const job = await this.findOne(id);
    if (!job) {
      throw new InternalServerErrorException('Job not found');
    }
    try {
      await this.jobRepository.remove(job);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to delete job',
        error.message,
      );
    }
  }

  async updateJobStatus(id: number, status: UpdateStatusDto): Promise<Job> {
    const job = await this.findOne(id);
    if (!job) {
      throw new InternalServerErrorException('Job not found');
    }

    try {
      job.status = status.status;
      return await this.jobRepository.save(job);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update job status',
        error.message,
      );
    }
  }

  async getAllJobsApplicantStatistics(): Promise<JobApplicantStatisticsDto[]> {
    return await this.jobApplicantService.getAllJobsApplicantStatistics();
  }

  async findApplicant(applicantId: number): Promise<JobApplicant> {
    const applicant = await this.applicantQueryBuilder()
      .where(`${TableAlias.JOB_APPLICANTS}.id = :applicantId`, {
        applicantId,
      })
      .leftJoinAndSelect(`${TableAlias.JOB_APPLICANTS}.job`, 'job')
      .leftJoinAndSelect(`${TableAlias.JOB_APPLICANTS}.applicant`, 'applicant')
      .leftJoinAndSelect(`applicant.user`, 'user')
      .leftJoinAndSelect(`user.documents`, 'documents')
      .leftJoinAndSelect(`user.licenses`, 'licenses')
      .leftJoinAndSelect(
        `user.employment_experiences`,
        'employment_experiences',
      )
      .leftJoinAndSelect(`user.driver`, 'driver')
      .getOne();

    if (!applicant) {
      throw new NotFoundException('Job applicant not found');
    }

    return applicant;
  }

  // Dashboard statistics method for AdminService
  async getJobsCreatedByHRCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder();

    if (dto.region_id) {
      query.leftJoin('jobs.user', 'user');
      query.leftJoin('user.role', 'role');
      query.where('role.name = :hrRole', { hrRole: UserRoleEnum.HR });
      query.andWhere('jobs.deleted_at IS NULL');
      query.andWhere('user.region_id = :regionId', { regionId: dto.region_id });
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        'jobs.created_at BETWEEN :startDate AND :endDate',
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }
}
