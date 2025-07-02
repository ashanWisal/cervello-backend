// src/user/dto/create-user.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsNumber,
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
  @IsString()
  security_level: string;

  @ApiProperty({
    description:
      'Indicates whether the user account is active. Should be a boolean value (true or false)',
    example: true,
  })
  @IsBoolean()
  is_active: boolean;

  @ApiProperty({
    description: 'Job title or position of the user within the organization',
    example: 'Logistics Manager',
  })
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
  @IsDateString()
  date_of_birth: string;

  @ApiProperty({
    description:
      'The gender of the user. Possible values could be "male", "female", or "other".',
    example: 'male',
  })
  @IsString()
  gender: string;

  @ApiProperty({
    description: 'The social security number (SSN) of the user.',
    example: '123-45-6789',
  })
  @IsString()
  ssn: string;

  // @ApiProperty({
  //   description: 'The country where the user resides.',
  //   example: 'United States',
  // })
  // country: string;

  @ApiProperty({
    description: 'The city where the user resides.',
    example: 'New York',
  })
  @IsString()
  city: string;
}
