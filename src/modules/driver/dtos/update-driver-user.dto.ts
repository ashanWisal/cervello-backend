import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsDateString } from 'class-validator';

export class UpdateDriverUserDto {
  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  full_name?: string;

  @ApiProperty({
    description: 'Phone number',
    example: '+1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Date of birth',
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

  @ApiProperty({
    description: 'Street address',
    example: '123 Main St, Apt 4B',
    required: false,
  })
  @IsOptional()
  @IsString()
  street_address?: string;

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
}
