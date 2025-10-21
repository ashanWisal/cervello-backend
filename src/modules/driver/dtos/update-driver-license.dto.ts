import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsDateString,
  IsArray,
  IsEnum,
} from 'class-validator';
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';

export class UpdateDriverLicenseDto {
  @ApiProperty({
    description: 'License ID (if updating existing license)',
    example: 1,
    required: false,
  })
  @IsOptional()
  license_id?: number;

  @ApiProperty({
    description: 'License type',
    enum: LicenseTypeEnum,
    required: false,
  })
  @IsOptional()
  @IsEnum(LicenseTypeEnum)
  license_type?: LicenseTypeEnum;

  @ApiProperty({
    description: 'License country',
    example: 'United States',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_country?: string;

  @ApiProperty({
    description: 'License state',
    example: 'CA',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_state?: string;

  @ApiProperty({
    description: 'License number',
    example: 'DL123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_number?: string;

  @ApiProperty({
    description: 'CDL class type',
    example: 'Class A',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_class_type?: string;

  @ApiProperty({
    description: 'CDL experience',
    example: '5 years',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_experience?: string;

  @ApiProperty({
    description: 'License expiry date',
    example: '2025-12-31',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  license_expiry_date?: string;

  @ApiProperty({
    description: 'License front image URL or path',
    example: 'uploads/licenses/front_12345.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_front_image?: string;

  @ApiProperty({
    description: 'License back image URL or path',
    example: 'uploads/licenses/back_12345.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_back_image?: string;

  @ApiProperty({
    description: 'Array of CDL endorsements',
    type: [String],
    example: ['H', 'N', 'T'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  endorsements?: string[];

  @ApiProperty({
    description: 'CDL front image URL or path',
    example: 'uploads/cdl/front_12345.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_front_image?: string;

  @ApiProperty({
    description: 'CDL back image URL or path',
    example: 'uploads/cdl/back_12345.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_back_image?: string;

  @ApiProperty({
    description: 'CDL license front image URL or path',
    example: 'uploads/licenses/cdl_front_12345.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_license_front_image?: string;

  @ApiProperty({
    description: 'CDL license back image URL or path',
    example: 'uploads/licenses/cdl_back_12345.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_license_back_image?: string;
}
