import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateEmploymentExperienceDto {
  @ApiProperty({
    description: 'Employment experience ID (for update operations)',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsInt()
  id?: number;

  @ApiProperty({
    description: 'Job position/title',
    example: 'Senior Truck Driver',
    required: false,
  })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiProperty({
    description: 'Employer name',
    example: 'ABC Logistics Inc.',
    required: false,
  })
  @IsOptional()
  @IsString()
  employer?: string;

  @ApiProperty({
    description: 'Country',
    example: 'USA',
    required: false,
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'City',
    example: 'New York',
    required: false,
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({
    description: 'Employment start date',
    example: '2020-01-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  start_date?: Date;

  @ApiProperty({
    description: 'Employment end date',
    example: '2023-12-31',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  end_date?: Date;

  @ApiProperty({
    description: 'Is currently employed at this position',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_present?: boolean;

  @ApiProperty({
    description: 'Reason for leaving',
    example: 'Career advancement',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason_for_leaving?: string;
}
