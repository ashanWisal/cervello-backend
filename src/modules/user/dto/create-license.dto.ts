import { ApiProperty } from '@nestjs/swagger';

import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { UserRoleEnum } from '../enums/user-roles.enum';
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';

export class CreateLicenseDto {
  @ApiProperty({
    description: 'The role of the user for this license',
    enum: UserRoleEnum,
    example: UserRoleEnum.DRIVER,
  })
  @IsEnum(UserRoleEnum)
  user_role: UserRoleEnum;

  @ApiProperty({
    description: 'The type of license (e.g., CDL, Commercial, Personal)',
    enum: LicenseTypeEnum,
    example: LicenseTypeEnum.CDL,
    required: false,
  })
  @IsOptional()
  @IsEnum(LicenseTypeEnum)
  license_type?: LicenseTypeEnum;

  @ApiProperty({
    description: 'The country where the license was issued',
    example: 'United States',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_country?: string;

  @ApiProperty({
    description: 'The state/province where the license was issued',
    example: 'California',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_state?: string;

  @ApiProperty({
    description: 'The license number/identifier',
    example: 'DL123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_number?: string;

  @ApiProperty({
    description: 'The CDL class type (e.g., Class A, Class B, Class C)',
    example: 'Class A',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_class_type?: string;

  @ApiProperty({
    description: 'The CDL experience level or description',
    example: '5+ years',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_experience?: string;

  @ApiProperty({
    description: 'The expiration date of the license in ISO 8601 format',
    example: '2025-12-31',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  license_expiry_date?: string;

  @ApiProperty({
    description: 'URL or path to the front image of the license',
    example: 'https://example.com/license-front.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_front_image?: string;

  @ApiProperty({
    description: 'URL or path to the back image of the license',
    example: 'https://example.com/license-back.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_back_image?: string;
}
