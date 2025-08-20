import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateJobApplicantDto {
  @ApiProperty({ example: 1, description: 'ID of the job being applied for' })
  @IsNotEmpty()
  job_id: number;

  @ApiProperty({
    example: 5,
    description: 'ID of the applicant applying for the job',
  })
  @IsOptional()
  @IsNotEmpty()
  applicant_id: number;

  @ApiProperty({
    example: 'pending',
    description: 'Status of the application',
    default: 'pending',
  })
  @IsOptional()
  @IsString()
  application_status?: string;

  @ApiProperty({
    example: '2025-07-17T12:00:00Z',
    description: 'Date and time when the application was submitted',
  })
  @IsNotEmpty()
  @IsDateString()
  applied_at: Date;

  @ApiProperty({
    example: '2025-07-20T10:30:00Z',
    description: 'Scheduled interview time (optional)',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  scheduled_at?: Date;
}
