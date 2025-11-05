import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ApplyJobDto } from '../dtos/apply-job.dto';
import { ApplicantService } from './applicant.service';
import { JobApplicantService } from './job-applicant.service';
import { ApplicationStatusEnum } from '../enums/application-status.enum';
import { JobApplicant } from '../entities/job-applicant.entity';
import { JobApplicantStatisticsDto } from '../dtos/job-applicant-statistics.dto';

@Injectable()
export class JobApplicationService {
  constructor(
    private readonly applicantService: ApplicantService,
    private readonly jobApplicantService: JobApplicantService,
  ) {}

  async applyForJob(dto: ApplyJobDto): Promise<JobApplicant> {
    const { user_id, job_id } = dto;

    if (!user_id || !job_id) {
      throw new BadRequestException(
        'User ID and Job ID are required to apply for a job',
      );
    }

    try {
      // Step 1: Check if user has already applied for this job
      const existingApplicant = await this.findApplicantByUserId(user_id);

      if (existingApplicant) {
        // Check if this applicant has already applied for this job
        const existingApplication = await this.checkExistingApplication(
          existingApplicant.id,
          job_id,
        );

        if (existingApplication) {
          throw new BadRequestException(
            'You have already applied for this job',
          );
        }

        // User has applicant record but hasn't applied for this job yet
        // Create job applicant record using existing applicant
        const jobApplication =
          await this.jobApplicantService.createJobApplicant({
            applicant_id: existingApplicant.id,
            job_id: job_id,
            application_status: ApplicationStatusEnum.PENDING,
            applied_at: new Date(),
          });

        if (!jobApplication) {
          throw new InternalServerErrorException(
            'Failed to create job application',
          );
        }

        return jobApplication;
      }

      // Step 2: No existing applicant, create new applicant record
      const createdApplicant = await this.applicantService.createApplicant({
        user_id: user_id,
        resume_url: '',
        cover_letter: '',
      });

      if (!createdApplicant) {
        throw new InternalServerErrorException('Failed to create applicant');
      }

      // Step 3: Create job applicant record (application)
      const jobApplication = await this.jobApplicantService.createJobApplicant({
        applicant_id: createdApplicant.id,
        job_id: job_id,
        application_status: ApplicationStatusEnum.PENDING,
        applied_at: new Date(),
      });

      if (!jobApplication) {
        throw new InternalServerErrorException(
          'Failed to create job application',
        );
      }

      return jobApplication;
    } catch (error) {
      // If it's already a BadRequestException or NotFoundException, rethrow it
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      // Handle any other errors
      throw new InternalServerErrorException(
        `Failed to apply for job: ${error.message}`,
      );
    }
  }

  async getAllJobsApplicantStatistics(): Promise<JobApplicantStatisticsDto[]> {
    return await this.jobApplicantService.getAllJobsApplicantStatistics();
  }

  private async findApplicantByUserId(user_id: number): Promise<any | null> {
    try {
      const applicant = await this.applicantService.findByUserId(user_id);
      return applicant;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      // If not found, return null
      return null;
    }
  }

  private async checkExistingApplication(
    applicant_id: number,
    job_id: number,
  ): Promise<JobApplicant | null> {
    try {
      const existingApplication =
        await this.jobApplicantService.findByJobIdAndApplicantId(
          job_id,
          applicant_id,
          false,
        );
      return existingApplication;
    } catch (error) {
      // If not found (NotFoundException), return null
      if (error instanceof NotFoundException) {
        return null;
      }
      throw error;
    }
  }
}
