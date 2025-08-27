import { TableAlias } from '@app/database/enums/table-alias.enum';
import { DriverService } from '@app/modules/driver/driver.service';
import { UserService } from '@app/modules/user/user.service';
import { forwardRef, Inject, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ApplicantHireDto } from '../dtos/applicant-hire.dto';
import { ChangeApplicationStatusDto } from '../dtos/change-application-status.dto';
import { CreateJobApplicantDto } from '../dtos/create-job-applicant.dto';
import { JobApplicant } from '../entities/job-applicant.entity';
import { ApplicationStatusEnum } from '../enums/application-status.enum';
import { ApplicantService } from './applicant.service';
import { JobService } from './job.service';
import { JobApplicantStatisticsDto } from '../dtos/job-applicant-statistics.dto';

export class JobApplicantService {
  constructor(
    @InjectRepository(JobApplicant)
    private readonly jobApplicantRepository: Repository<JobApplicant>,
    private readonly jobService: JobService,
    private readonly applicantService: ApplicantService,
    private readonly userService: UserService,
    @Inject(forwardRef(() => DriverService))
    private readonly driverService: DriverService,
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

    if (application_status === ApplicationStatusEnum.SCHEDULED) {
      jobApplication.application_status = application_status;
      jobApplication.scheduled_at = scheduled_at;
      // Mail the applicant for the interview
    } else {
      jobApplication.application_status = application_status;
    }

    return await this.jobApplicantRepository.save(jobApplication);
  }

  async hireOrRejectApplicant(applicant_id: number, dto: ApplicantHireDto) {
    const { job_id: jobId, application_status } = dto;

    // Ensure application exists
    const jobApplication = await this.findByJobIdAndApplicantId(
      jobId,
      applicant_id,
      false,
    );

    // If rejection, just update status and return
    if (application_status === ApplicationStatusEnum.REJECTED) {
      jobApplication.application_status = ApplicationStatusEnum.REJECTED;
      return await this.jobApplicantRepository.save(jobApplication);
    }

    // For hiring, we need to update multiple entities
    const applicant = await this.applicantService.findOne(applicant_id);
    if (!applicant) {
      throw new NotFoundException('Applicant not found');
    }

    if (!applicant.user) {
      throw new NotFoundException('User not found for this applicant');
    }
    // Update user verification status
    await this.userService.update(applicant.user.id, {
      is_verified: true,
    });

    // Find driver by user_id and update driver status
    const driver = await this.driverService.findDriverByUserId(
      applicant.user.id,
    );
    if (driver) {
      console.log('FOR Driver : ', driver);

      await this.driverService.updateDriver(driver.id, {
        is_active: true,
        is_approved: true,
      });
    } else {
      throw new NotFoundException('Driver not found for this applicant');
    }

    // Update job application status to hired
    jobApplication.application_status = ApplicationStatusEnum.HIRED;
    await this.jobApplicantRepository.save(jobApplication);

    return applicant;
  }

  async getAllJobsApplicantStatistics(): Promise<JobApplicantStatisticsDto[]> {
    // Get all applications with job details
    const applications = await this.jobApplicantRepository
      .createQueryBuilder('ja')
      .leftJoinAndSelect('ja.job', 'job')
      .leftJoinAndSelect('ja.applicant', 'applicant')
      .leftJoinAndSelect('applicant.user', 'user')
      .leftJoinAndSelect('user.driver', 'driver')
      .getMany();

    // Use Map for better performance and cleaner grouping
    const jobGroups = new Map<number, JobApplicant[]>();

    // Single pass to group applications
    applications.forEach((app) => {
      const jobId = app.job.id;
      if (!jobGroups.has(jobId)) {
        jobGroups.set(jobId, []);
      }
      jobGroups.get(jobId)!.push(app);
    });

    // Process each job group
    return Array.from(jobGroups.entries()).map(([jobId, jobApplications]) => {
      const job = jobApplications[0].job;

      // Single pass to calculate all statistics
      const stats = jobApplications.reduce(
        (acc, app) => {
          // Count by driver type
          if (app.applicant?.user?.driver?.driver_type) {
            const driverType = app.applicant.user.driver.driver_type;
            acc.applicants_by_job_type[driverType] =
              (acc.applicants_by_job_type[driverType] || 0) + 1;
          }

          // Count by application status
          const status = app.application_status;
          acc.application_status_breakdown[status] =
            (acc.application_status_breakdown[status] || 0) + 1;

          return acc;
        },
        {
          applicants_by_job_type: {},
          application_status_breakdown: {},
        },
      );

      return {
        job_id: jobId,
        job_title: job.title,
        job_type: job.job_type,
        job_category: job.job,
        experience: job.experience,
        total_applicants: jobApplications.length,
        applicants_by_job_type: stats.applicants_by_job_type,
        applicants_by_job_category: {
          [job.job]: jobApplications.length,
        },
        salary: job.salary,
        application_status_breakdown: stats.application_status_breakdown,
      };
    });
  }
}
