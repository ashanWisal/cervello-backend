import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsDateString,
  IsArray,
  IsEnum,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';

export class UpdateDriverLicenseDto {
  @ApiProperty({
    description:
      'License ID (ignored - all licenses are replaced when updating)',
    example: 1,
    required: false,
  })
  @IsOptional()
  id?: number;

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
  @Transform(({ value }) => {
    // Filter out string representations of null/undefined and empty strings
    if (
      !value ||
      value === 'null' ||
      value === 'undefined' ||
      value === '' ||
      value === 'Invalid Date'
    ) {
      return undefined;
    }
    return value;
  })
  @IsDateString()
  license_expiry_date?: string;

  @ApiProperty({
    description: 'Array of CDL endorsements',
    type: [String],
    example: ['H', 'N', 'T'],
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    // Handle string JSON array
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [value];
      } catch {
        // If parsing fails, treat as comma-separated string
        return value.split(',').map((v) => v.trim());
      }
    }
    // Handle already parsed array
    if (Array.isArray(value)) {
      return value;
    }
    // Handle single value
    return [value];
  })
  @IsArray()
  endorsements?: string[];

  // Note: File uploads (license_front_image, license_back_image, cdl_front_image,
  // cdl_back_image, cdl_license_front_image, cdl_license_back_image) are handled
  // at the root level of the request, not within the nested license object
}
