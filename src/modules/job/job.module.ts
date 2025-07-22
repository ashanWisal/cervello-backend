import { forwardRef, Module } from '@nestjs/common';
import { JobService } from './services/job.service';
import { JobController } from './job.controller';
import { Job } from './entities/job.entity';
import { Applicant } from './entities/applicant.entity';
import { JobApplicant } from './entities/job-applicant.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ApplicantService } from './services/applicant.service';
import { JobApplicantService } from './services/job-applicant.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Job, Applicant, JobApplicant]),
    AuthModule,
    forwardRef(() => JobModule),
  ],
  providers: [JobService, ApplicantService, JobApplicantService],
  controllers: [JobController],
  exports: [JobService, ApplicantService, JobApplicantService],
})
export class JobModule {}
