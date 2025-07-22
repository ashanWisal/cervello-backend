import { TableAlias } from '@app/database/enums/table-alias.enum';
import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ChangeApplicationStatusDto } from '../dtos/change-application-status.dto';
import { CreateJobApplicantDto } from '../dtos/create-job-applicant.dto';
import { JobApplicant } from '../entities/job-applicant.entity';
import { ApplicantService } from './applicant.service';
import { JobService } from './job.service';

export class JobApplicantService {
  constructor(
    @InjectRepository(JobApplicant)
    private readonly jobApplicantRepository: Repository<JobApplicant>,
    private readonly jobService: JobService,
    private readonly applicantService: ApplicantService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<JobApplicant> {
    return this.jobApplicantRepository.createQueryBuilder(
      TableAlias.JOB_APPLICANTS,
    );
  }

  async createJobApplicant(dto: CreateJobApplicantDto): Promise<JobApplicant> {
    const job = await this.jobService.findOne(dto.job_id);
    const applicant = await this.applicantService.findOne(dto.applicant_id);
    const jobApplicant = this.jobApplicantRepository.create({
      ...dto,
      job,
      applicant,
    });
    return await this.jobApplicantRepository.save(jobApplicant);
  }

  async findByJobIdAndApplicantId(
    job_id: number,
    applicant_id: number,
    withRelations: boolean = true,
  ): Promise<JobApplicant> {
    let query = this.jobApplicantRepository.createQueryBuilder('job_applicant');
    if (withRelations) {
      query = query
        .leftJoinAndSelect('job_applicant.job', 'job')
        .leftJoinAndSelect('job_applicant.applicant', 'applicant');
    } else {
      query = query
        .leftJoin('job_applicant.job', 'job')
        .leftJoin('job_applicant.applicant', 'applicant');
    }
    query = query
      .where('job.id = :job_id', { job_id })
      .andWhere('applicant.id = :applicant_id', { applicant_id });

    const application = await query.getOne();

    if (!application) {
      throw new NotFoundException(
        'Application not found for given job and applicant',
      );
    }

    return application;
  }

  async saveApplication(application: JobApplicant): Promise<JobApplicant> {
    return await this.jobApplicantRepository.save(application);
  }

  async updateStatus(applicant_id: number, dto: ChangeApplicationStatusDto) {
    const { job_id: jodId, application_status, scheduled_at } = dto;

    const applicant = await this.applicantService.findOne(applicant_id);

    if (!applicant) {
      throw new NotFoundException('Applicant not found.');
    }

    const jobApplication = await this.findByJobIdAndApplicantId(
      jodId,
      applicant_id,
      false,
    );

    jobApplication.application_status = application_status;
    jobApplication.scheduled_at = scheduled_at;

    return await this.jobApplicantRepository.save(jobApplication);
  }
}
