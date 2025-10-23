import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateEmploymentExperienceDto {
  @ApiProperty({
    description: 'User ID',
    example: 1,
  })
  @IsInt()
  user_id: number;

  @ApiProperty({
    description: 'Job position/title',
    example: 'Senior Truck Driver',
  })
  @IsString()
  position: string;

  @ApiProperty({
    description: 'Employer name',
    example: 'ABC Logistics Inc.',
  })
  @IsString()
  employer: string;

  @ApiProperty({
    description: 'Country',
    example: 'USA',
  })
  @IsString()
  country: string;

  @ApiProperty({
    description: 'City',
    example: 'New York',
  })
  @IsString()
  city: string;

  @ApiProperty({
    description: 'Employment start date',
    example: '2020-01-15',
  })
  @IsDateString()
  start_date: Date;

  @ApiProperty({
    description: 'Employment end date (optional if currently employed)',
    example: '2023-12-31',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  end_date?: Date;

  @ApiProperty({
    description: 'Is currently employed at this position',
    example: false,
  })
  @IsBoolean()
  is_present: boolean;

  @ApiProperty({
    description: 'Reason for leaving (optional)',
    example: 'Career advancement',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason_for_leaving?: string;
}
