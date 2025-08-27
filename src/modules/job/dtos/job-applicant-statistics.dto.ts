import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { JobTypeEnum } from '../enums/job-type.enum';
import { JobCategoryEnum } from '../enums/job-category.enum';
import { ApplicationStatusEnum } from '../enums/application-status.enum';

export class JobApplicantStatisticsDto {
  @IsNumber()
  @ApiProperty({ description: 'The unique identifier of the job' })
  job_id: number;

  @IsString()
  @ApiProperty({ description: 'The title of the job' })
  job_title: string;

  @IsEnum(JobTypeEnum)
  @ApiProperty({
    enum: JobTypeEnum,
    description: 'The type of the job (onsite or work-from-home)',
  })
  job_type: JobTypeEnum;

  @IsEnum(JobCategoryEnum)
  @ApiProperty({
    enum: JobCategoryEnum,
    description: 'The job category (permanent, contract, internship)',
  })
  job_category: JobCategoryEnum;

  @IsString()
  @ApiProperty({ description: 'Experience required for the job' })
  experience: string;

  @IsNumber()
  @ApiProperty({ description: 'Total number of applicants for this job' })
  total_applicants: number;

  @IsObject()
  @IsOptional()
  @ApiProperty({
    description: 'Breakdown of applicants by job type',
    example: {
      onsite: 10,
      'work-from-home': 5,
    },
  })
  applicants_by_job_type: {
    [key in JobTypeEnum]?: number;
  };

  @IsObject()
  @IsOptional()
  @ApiProperty({
    description: 'Breakdown of applicants by job category',
    example: {
      permanent: 8,
      contract: 5,
      internship: 2,
    },
  })
  applicants_by_job_category: {
    [key in JobCategoryEnum]?: number;
  };

  @IsNumber()
  @IsOptional()
  @ApiProperty({
    description: 'The salary offered for this job position',
    example: 50000,
  })
  salary: number;

  @IsObject()
  @IsOptional()
  @ApiProperty({
    description: 'Breakdown of applicants by application status',
    example: {
      pending: 8,
      scheduled: 4,
      hired: 2,
      rejected: 1,
    },
  })
  application_status_breakdown: {
    [key in ApplicationStatusEnum]?: number;
  };
}
