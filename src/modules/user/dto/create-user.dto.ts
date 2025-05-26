// src/user/dto/create-user.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsEmail, IsNumber, IsString } from 'class-validator';

export class CreateUserDto {
  @IsNumber()
  @Transform(({ value }) => Number(value))
  role_id: number;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsNumber()
  region_id: number;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsString()
  password: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsString()
  full_name: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsDateString()
  date_of_birth: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsString()
  gender: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsString()
  ssn: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsString()
  country: string;

  @ApiProperty({
    description: 'The ID of the region the user belongs to',
    example: 1,
  })
  @IsString()
  city: string;
}
