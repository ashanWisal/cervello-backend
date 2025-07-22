import { TableAlias } from '@app/database/enums/table-alias.enum';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateJobApplicantDto } from '../dtos/create-job-applicant.dto';
import { JobApplicant } from '../entities/job-applicant.entity';
import { JobService } from './job.service';
import { ApplicantService } from './applicant.service';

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
}
