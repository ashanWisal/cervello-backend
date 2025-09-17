import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { JobTypeEnum } from '../enums/job-type.enum';
import { JobCategoryEnum } from '../enums/job-category.enum';
import { JobStatusEnum } from '../enums/job-status.enum';

export class CreateJobDto {
  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'The unique identifier of user who posted the job',
  })
  posted_by?: number;

  @IsString()
  @ApiProperty({ description: 'The title of the job' })
  title: string;

  @IsNumber()
  @ApiProperty({
    description:
      'The ID of the region the user belongs to. This is a numeric identifier for the region.',
    example: 101,
  })
  region_id: number;

  @IsString()
  @ApiProperty({ description: 'The description of the job' })
  description: string;

  @IsEnum(JobTypeEnum)
  @ApiProperty({
    enum: JobTypeEnum,
    description: 'The type of the job (onsite or work-from-home)',
  })
  job_type: JobTypeEnum;

  @IsEnum(JobCategoryEnum)
  @ApiProperty({
    enum: JobCategoryEnum,
    description: 'The job category (e.g., permanent, contract, internship)',
  })
  job: JobCategoryEnum;

  @IsEnum(JobStatusEnum)
  @ApiProperty({
    enum: JobStatusEnum,
    description: 'The staus of the job (active or in-active)',
  })
  status: JobStatusEnum;

  @IsNumber()
  @ApiProperty({ description: 'The salary for the job' })
  salary: number;

  @IsString()
  @ApiProperty({ description: 'The last experience for the job' })
  experience: string;

  @IsDateString()
  @ApiProperty({ description: 'Date of joining', example: '2023-10-01' })
  application_start_date: string;

  @IsDateString()
  @ApiProperty({ description: 'Date of joining', example: '2023-10-01' })
  application_end_date: string;
}
