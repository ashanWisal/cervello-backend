import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsDateString, IsEmail } from 'class-validator';

/**
 * DTO for updating user data associated with a driver
 * All fields are optional for incremental updates
 */
export class UpdateDriverUserDto {
  // Basic Information
  @ApiProperty({
    description: 'First name of the user',
    example: 'John',
    required: false,
  })
  @IsOptional()
  @IsString()
  first_name?: string;

  @ApiProperty({
    description: 'Last name of the user',
    example: 'Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  full_name?: string;

  @ApiProperty({
    description: 'Email address',
    example: 'john.doe@example.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    description: 'Phone number',
    example: '+1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @ApiProperty({
    description: 'Phone (legacy field)',
    example: '+1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Job title',
    example: 'Senior Truck Driver',
    required: false,
  })
  @IsOptional()
  @IsString()
  job_title?: string;

  // Personal Information
  @ApiProperty({
    description: 'Date of birth (YYYY-MM-DD)',
    example: '1990-01-01',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  date_of_birth?: string;

  @ApiProperty({
    description: 'Gender',
    example: 'male',
    required: false,
  })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({
    description: 'Social Security Number',
    example: '123-45-6789',
    required: false,
  })
  @IsOptional()
  @IsString()
  ssn?: string;

  // Address Information
  @ApiProperty({
    description: 'Street address',
    example: '123 Main St, Apt 4B',
    required: false,
  })
  @IsOptional()
  @IsString()
  street_address?: string;

  @ApiProperty({
    description: 'City',
    example: 'New York',
    required: false,
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({
    description: 'State',
    example: 'NY',
    required: false,
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({
    description: 'Zip code',
    example: '10001',
    required: false,
  })
  @IsOptional()
  @IsString()
  zip_code?: string;

  // Citizenship & Residence
  @ApiProperty({
    description: 'Country of citizenship',
    example: 'United States',
    required: false,
  })
  @IsOptional()
  @IsString()
  citizenship_country?: string;

  @ApiProperty({
    description: 'Country of residence',
    example: 'United States',
    required: false,
  })
  @IsOptional()
  @IsString()
  residence_country?: string;

  // Status Fields
  @ApiProperty({
    description: 'Security level',
    example: 'standard',
    required: false,
  })
  @IsOptional()
  @IsString()
  security_level?: string;

  @ApiProperty({
    description: 'Termination reason (if applicable)',
    example: 'Voluntary resignation',
    required: false,
  })
  @IsOptional()
  @IsString()
  terminate_reason?: string;
}
