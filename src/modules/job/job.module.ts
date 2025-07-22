import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Applicant } from './entities/applicant.entity';
import { JobApplicant } from './entities/job-applicant.entity';
import { Job } from './entities/job.entity';
import { JobController } from './job.controller';
import { ApplicantService } from './services/applicant.service';
import { JobApplicantService } from './services/job-applicant.service';
import { JobService } from './services/job.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Job, Applicant, JobApplicant]),
    AuthModule,
  ],
  providers: [JobService, ApplicantService, JobApplicantService],
  controllers: [JobController],
  exports: [JobService, ApplicantService, JobApplicantService],
})
export class JobModule {}
