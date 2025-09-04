import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { HROnly, Public } from '@app/shared/decorators/user-access.decorators';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { User } from '../user/entities/user.entity';
import { ChangeApplicationStatusDto } from './dtos/change-application-status.dto';
import { CreateJobDto } from './dtos/create-job.dto';
import { FindFilteredJobDto } from './dtos/find-filtered-jobs.dto';
import { UpdateJobDto } from './dtos/update-job.dto';
import { UpdateStatusDto } from './dtos/update-status.dto';
import { Job } from './entities/job.entity';
import { JobService } from './services/job.service';
import { FindAllApplicantDto } from './dtos/find-all-applicant.dto';
import { ApplicantHireDto } from './dtos/applicant-hire.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('job')
@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Post()
  async create(
    @Body() dto: CreateJobDto,
    @GetUser() { id }: User,
  ): Promise<Job> {
    return await this.jobService.create(dto, id);
  }

  @Get()
  @Public()
  async findAll(@Query() query: FindFilteredJobDto): Promise<Job[]> {
    return await this.jobService.findAll({
      ...query,
    });
  }

  @HROnly()
  @Get('job-applicants')
  async findAllJobApplicants(
    @GetUser() user: User,
    @Query() query: FindAllApplicantDto,
  ) {
    return await this.jobService.applicantService.findAll(user, query);
  }

  @HROnly()
  @Get('all-applicant-statistics')
  async getAllJobsApplicantStatistics() {
    return await this.jobService.getAllJobsApplicantStatistics();
  }

  @Get(':id')
  async findOne(@Param('id') id): Promise<Job> {
    return await this.jobService.findOne(id);
  }

  @HROnly()
  @Get('job-applicant/:id')
  async findOneApplicant(@Param('id') id: number) {
    return await this.jobService.findOneApplicant(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateJobDto,
  ): Promise<Job> {
    return await this.jobService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return await this.jobService.remove(id);
  }

  @Patch(':id')
  async UpdateJobStatus(
    @Param('id') id: number,
    @Body() dto: UpdateStatusDto,
  ): Promise<Job> {
    return await this.jobService.updateJobStatus(id, dto);
  }

  // This will be utilized for Scheduling interviews
  @HROnly()
  @Patch('application/:id/update-status')
  async changeApplicationStatus(
    @Param('id') id: number,
    @Body() dto: ChangeApplicationStatusDto,
  ) {
    return await this.jobService.jobApplicantService.updateStatus(id, dto);
  }

  @Patch('applicants/:id/hire')
  async hireApplicant(@Param('id') id: number, @Body() dto: ApplicantHireDto) {
    return await this.jobService.jobApplicantService.hireOrRejectApplicant(
      id,
      dto,
    );
  }
}
