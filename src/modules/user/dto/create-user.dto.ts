// src/user/dto/create-user.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    description:
      'The ID of the role of user. This is a numeric identifier for the region.',
    example: 1,
  })
  @IsNumber()
  @Transform(({ value }) => Number(value))
  role_id: number;

  @ApiProperty({
    description:
      'The ID of the region the user belongs to. This is a numeric identifier for the region.',
    example: 101,
  })
  @IsNumber()
  region_id: number;

  @ApiProperty({
    description:
      'The email address of the user. This must be a valid email format.',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description:
      'Security level assigned to the user (e.g., admin, manager, employee)',
    example: 'admin',
  })
  @IsOptional()
  @IsString()
  security_level?: string;

  @ApiProperty({
    description: 'Job title or position of the user within the organization',
    example: 'Logistics Manager',
  })
  @IsOptional()
  @IsString()
  job_title: string;

  @ApiProperty({
    description:
      'The password for the user account. This should be a secure string.',
    example: 'P@ssw0rd!',
  })
  @IsString()
  password: string;

  @ApiProperty({
    description:
      'The phone number of the user. This should include the country code if applicable.',
    example: '+1234567890',
  })
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'The full name of the user.',
    example: 'John Doe',
  })
  @IsString()
  full_name: string;

  @ApiProperty({
    description: 'The date of birth of the user in ISO 8601 format.',
    example: '1990-01-01',
  })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) =>
    value === '' || value === undefined ? null : value,
  )
  date_of_birth?: string | null;

  @ApiProperty({
    description:
      'The gender of the user. Possible values could be "male", "female", or "other".',
    example: 'male',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) =>
    value === '' || value === undefined ? null : value,
  )
  gender?: string | null;

  @ApiProperty({
    description: 'The social security number (SSN) of the user.',
    example: '123-45-6789',
  })
  @IsString()
  ssn: string;

  @ApiProperty({
    description: 'The city where the user resides.',
    example: 'New York',
  })
  @IsString()
  city: string;

  @ApiProperty({
    description: 'The state where the user resides.',
    example: 'New York',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({
    description: 'The zip code where the user resides.',
    example: '10001',
  })
  @IsOptional()
  @IsString()
  zip_code?: string;

  @ApiProperty({
    description: 'The street address of the user.',
    example: '123 Main Street, Apt 4B',
  })
  @IsOptional()
  @IsString()
  street_address?: string;

  @ApiProperty({
    description: 'The reason of the termination for the user.',
    example: 'New York',
  })
  @IsOptional()
  @IsString()
  terminate_reason?: string;

  @ApiProperty({
    description: 'The country of citizenship for the user.',
    example: 'United States',
    required: false,
  })
  @IsOptional()
  @IsString()
  citizenship_country?: string;

  @ApiProperty({
    description: 'The country of residence for the user.',
    example: 'Canada',
    required: false,
  })
  @IsOptional()
  @IsString()
  residence_country?: string;
}
