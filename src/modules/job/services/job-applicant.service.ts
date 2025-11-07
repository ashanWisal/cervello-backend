import { TableAlias } from '@app/database/enums/table-alias.enum';
import { DriverService } from '@app/modules/driver/driver.service';
import { UserService } from '@app/modules/user/user.service';
import { forwardRef, Inject, NotFoundException, Logger } from '@nestjs/common';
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
import { NotificationService } from '../../notification/notification.service';
import { NotificationType } from '../../notification/entities/notification.entity';
import { MailerUtil } from '@app/shared/helpers/mailer.util';

export class JobApplicantService {
  private readonly logger = new Logger(JobApplicantService.name);

  constructor(
    @InjectRepository(JobApplicant)
    private readonly jobApplicantRepository: Repository<JobApplicant>,
    private readonly jobService: JobService,
    private readonly applicantService: ApplicantService,
    private readonly userService: UserService,
    @Inject(forwardRef(() => DriverService))
    private readonly driverService: DriverService,
    private readonly notificationService: NotificationService,
    private readonly mailerUtil: MailerUtil,
  ) {}

  private queryBuilder(): SelectQueryBuilder<JobApplicant> {
    return this.jobApplicantRepository.createQueryBuilder(
      TableAlias.JOB_APPLICANTS,
    );
  }

  async countActiveApplicants(): Promise<number> {
    return await this.queryBuilder()
      .where(
        `${TableAlias.JOB_APPLICANTS}.application_status != :excludedStatus`,
        { excludedStatus: ApplicationStatusEnum.HIRED },
      )
      .getCount();
  }

  async createJobApplicant(dto: CreateJobApplicantDto): Promise<JobApplicant> {
    const job = await this.jobService.findOne(dto.job_id);
    const applicant = await this.applicantService.findOne(dto.applicant_id);
    const jobApplicant = this.jobApplicantRepository.create({
      ...dto,
      job,
      applicant,
    });

    const savedJobApplicant =
      await this.jobApplicantRepository.save(jobApplicant);

    // Create notification for new job application
    try {
      await this.notificationService.createRoleBasedNotification(['hr'], {
        type: NotificationType.JOB_APPLICATION_RECEIVED,
        message: `New job application received from ${applicant.user?.full_name || 'Unknown'} for ${job.title}`,
        metadata: {
          applicantName: applicant.user?.full_name || 'Unknown',
          jobTitle: job.title,
          applicationId: savedJobApplicant.id,
        },
      });
    } catch (notificationError) {
      console.warn(
        `Failed to create notification for new job application: ${notificationError.message}`,
      );
    }

    return savedJobApplicant;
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

      // Send interview invitation email
      try {
        // Get job details with relations
        const job = await this.jobService.findOne(jodId);

        // Get applicant with user relation
        const applicantWithUser =
          await this.applicantService.findOne(applicant_id);

        if (!applicantWithUser?.user) {
          throw new NotFoundException('User not found for this applicant');
        }

        if (!job) {
          throw new NotFoundException('Job not found');
        }

        // Format scheduled_at to extract date and time
        const scheduledDate =
          scheduled_at instanceof Date ? scheduled_at : new Date(scheduled_at);

        const interviewTime = scheduledDate.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

        // Send interview invitation email
        await this.mailerUtil.sendInterviewInvitation(
          applicantWithUser.user.email,
          applicantWithUser.user.full_name || 'Candidate',
          applicantWithUser.user.phone,
          job.title,
          job.description,
          scheduledDate,
          interviewTime,
        );
      } catch (emailError) {
        this.logger.error(
          `Failed to send interview invitation email to applicant ${applicant_id} for job ${jodId}:`,
          emailError,
        );
        // Continue with saving the application status even if email fails
      }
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
      const savedJobApplication =
        await this.jobApplicantRepository.save(jobApplication);

      // Get applicant details for notification
      const applicant = await this.applicantService.findOne(applicant_id);

      // Create notification for applicant rejection
      try {
        if (applicant?.user_id) {
          await this.notificationService.createNotification({
            type: NotificationType.APPLICANT_REJECTED,
            message: `Thank you for your application. We have decided to move forward with other candidates`,
            recipient_id: applicant.user_id,
          });
        }
      } catch (notificationError) {
        console.warn(
          `Failed to create notification for applicant rejection: ${notificationError.message}`,
        );
      }

      return savedJobApplication;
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

    // Get job details for email and notification
    const job = await this.jobService.findOne(jobId);

    // Send hiring confirmation email
    try {
      await this.mailerUtil.sendHiringEmail(
        applicant.user.email,
        applicant.user.full_name || 'Candidate',
        job?.title,
        new Date(),
      );
    } catch (emailError) {
      // Log error but don't fail the operation
      this.logger.error(
        `Failed to send hiring email to applicant ${applicant_id} for job ${jobId}:`,
        emailError,
      );
      // Continue with notification even if email fails
    }

    // Create notification for successful hiring
    try {
      await this.notificationService.createNotification({
        type: NotificationType.APPLICANT_HIRED,
        message: `Congratulations! You have been hired as ${job?.title || 'Driver'}`,
        recipient_id: applicant.user.id,
        metadata: {
          position: job?.title || 'Driver',
        },
      });
    } catch (notificationError) {
      this.logger.warn(
        `Failed to create notification for applicant hiring: ${notificationError.message}`,
      );
    }

    return applicant;
  }

  async getAllJobsApplicantStatistics(): Promise<JobApplicantStatisticsDto[]> {
    // Get all jobs with their applicant counts using a simple COUNT query
    return await this.jobApplicantRepository
      .createQueryBuilder('ja')
      .select([
        'job.id as job_id',
        'job.title as job_title',
        'job.job_type as job_type',
        'job.job as job_category',
        'job.experience as experience',
        'job.salary as salary',
        'COUNT(ja.id) as total_applicants',
      ])
      .leftJoin('ja.job', 'job')
      .groupBy('job.id')
      .getRawMany();
  }

  async findAll(): Promise<JobApplicant[]> {
    return await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.JOB_APPLICANTS}.job`, 'job')
      .leftJoinAndSelect(`${TableAlias.JOB_APPLICANTS}.applicant`, 'applicant')
      .getMany();
  }

  async findOne(id: number): Promise<JobApplicant> {
    const jobApplicant = await this.queryBuilder()
      .where(`${TableAlias.JOB_APPLICANTS}.id = :id`, { id })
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

    if (!jobApplicant) {
      throw new NotFoundException('Job Applicant not found');
    }
    return jobApplicant;
  }

  async getApplicant(
    applicantId: number,
    withRelation?: string[],
  ): Promise<JobApplicant> {
    const qb = this.queryBuilder().where(
      `${TableAlias.JOB_APPLICANTS}.applicant_id = :applicantId`,
      {
        applicantId,
      },
    );

    const allowedRelations: Record<string, string> = {
      job: `${TableAlias.JOB_APPLICANTS}.job`,
      applicant: `${TableAlias.JOB_APPLICANTS}.applicant`,
      user: `applicant.user`,
      'user.documents': `user.documents`,
      'user.licenses': `user.licenses`,
      'user.employment_experiences': `user.employment_experiences`,
      'user.driver': `user.driver`,
    };

    if (Array.isArray(withRelation) && withRelation.length > 0) {
      for (const relation of withRelation) {
        const joinPath = allowedRelations[relation];
        if (joinPath) {
          const alias = relation.split('.').pop();
          qb.leftJoinAndSelect(joinPath, alias);
        }
      }
    }

    const applicant = await qb.getOne();

    if (!applicant) {
      throw new NotFoundException('Job applicant not found');
    }

    return applicant;
  }
}
