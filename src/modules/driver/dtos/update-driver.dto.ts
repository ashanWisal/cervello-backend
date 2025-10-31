import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsEnum,
  IsInt,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type, Transform, plainToInstance } from 'class-transformer';
import { DriverTypeEnum } from '../Enums/driver-type.enum';
import { DriverAvailabiityEnum } from '../Enums/driver-availability';
import { DriverEntityTypeEnum } from '../Enums/driver-entity-type.enum';
import { UpdateDriverUserDto } from './update-driver-user.dto';
import { UpdateDriverLicenseDto } from './update-driver-license.dto';
import { UpdateEmploymentExperienceDto } from '@modules/user/dto/update-employment-experience.dto';

export class UpdateDriverDto {
  @ApiProperty({
    description: 'User data to update',
    type: UpdateDriverUserDto,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  })
  @ValidateNested()
  @Type(() => UpdateDriverUserDto)
  user?: UpdateDriverUserDto;

  @ApiProperty({
    description: 'Licenses data to create/update',
    type: [UpdateDriverLicenseDto],
    required: false,
  })
  @IsOptional()
  @Type(() => UpdateDriverLicenseDto)
  @ValidateNested({ each: true })
  @Transform(({ value }) => {
    // Handle explicit null, undefined, empty string - return undefined to skip validation
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      value === 'null' ||
      value === 'undefined'
    ) {
      return undefined;
    }

    // Handle string JSON
    if (typeof value === 'string') {
      // Detect common mistake: "[object Object]" string
      if (value.includes('[object Object]')) {
        throw new Error(
          'licenses must be sent as a JSON string. Use JSON.stringify() before appending to FormData.',
        );
      }

      try {
        const parsed = JSON.parse(value);

        // If it's an array, transform each item to DTO instance
        if (Array.isArray(parsed)) {
          return parsed.map((item) =>
            plainToInstance(UpdateDriverLicenseDto, item, {
              enableImplicitConversion: true,
              exposeDefaultValues: true,
            }),
          );
        }

        // If it's an object, wrap it in an array and transform
        if (typeof parsed === 'object' && parsed !== null) {
          return [
            plainToInstance(UpdateDriverLicenseDto, parsed, {
              enableImplicitConversion: true,
              exposeDefaultValues: true,
            }),
          ];
        }

        return undefined;
      } catch (error) {
        console.log(error);
        return undefined;
      }
    }

    // Handle already parsed array - transform each item
    if (Array.isArray(value)) {
      return value.map((item) =>
        plainToInstance(UpdateDriverLicenseDto, item, {
          enableImplicitConversion: true,
          exposeDefaultValues: true,
        }),
      );
    }

    // Handle single object - wrap in array and transform
    if (typeof value === 'object' && value !== null) {
      return [
        plainToInstance(UpdateDriverLicenseDto, value, {
          enableImplicitConversion: true,
          exposeDefaultValues: true,
        }),
      ];
    }

    return undefined;
  })
  @IsArray()
  licenses?: UpdateDriverLicenseDto[];

  @ApiProperty({
    description: 'Employment experiences data to create/update',
    type: [UpdateEmploymentExperienceDto],
    required: false,
  })
  @IsOptional()
  @Type(() => UpdateEmploymentExperienceDto)
  @ValidateNested({ each: true })
  @Transform(({ value }) => {
    // Handle explicit null, undefined, empty string - return undefined to skip validation
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      value === 'null' ||
      value === 'undefined'
    ) {
      return undefined;
    }

    // Handle string JSON
    if (typeof value === 'string') {
      // Detect common mistake: "[object Object]" string
      if (value.includes('[object Object]')) {
        throw new Error(
          'employment_experiences must be sent as a JSON string. Use JSON.stringify() before appending to FormData.',
        );
      }

      try {
        const parsed = JSON.parse(value);

        // If it's an array, transform each item to DTO instance
        if (Array.isArray(parsed)) {
          return parsed.map((item) =>
            plainToInstance(UpdateEmploymentExperienceDto, item, {
              enableImplicitConversion: true,
              exposeDefaultValues: true,
            }),
          );
        }

        // If it's an object, wrap it in an array and transform
        if (typeof parsed === 'object' && parsed !== null) {
          return [
            plainToInstance(UpdateEmploymentExperienceDto, parsed, {
              enableImplicitConversion: true,
              exposeDefaultValues: true,
            }),
          ];
        }

        return undefined;
      } catch (error) {
        console.log(error);
        return undefined;
      }
    }

    // Handle already parsed array - transform each item
    if (Array.isArray(value)) {
      return value.map((item) =>
        plainToInstance(UpdateEmploymentExperienceDto, item, {
          enableImplicitConversion: true,
          exposeDefaultValues: true,
        }),
      );
    }

    // Handle single object - wrap in array and transform
    if (typeof value === 'object' && value !== null) {
      return [
        plainToInstance(UpdateEmploymentExperienceDto, value, {
          enableImplicitConversion: true,
          exposeDefaultValues: true,
        }),
      ];
    }

    return undefined;
  })
  @IsArray()
  employment_experiences?: UpdateEmploymentExperienceDto[];

  // Driver-specific fields
  @ApiProperty({
    description: 'Driver type',
    enum: DriverTypeEnum,
    required: false,
  })
  @IsOptional()
  @IsEnum(DriverTypeEnum)
  driver_type?: DriverTypeEnum;

  @ApiProperty({
    description: 'Availability status',
    enum: DriverAvailabiityEnum,
    required: false,
  })
  @IsOptional()
  @IsEnum(DriverAvailabiityEnum)
  availability_status?: DriverAvailabiityEnum;

  @ApiProperty({
    description: 'Entity type',
    enum: DriverEntityTypeEnum,
    required: false,
  })
  @IsOptional()
  @IsEnum(DriverEntityTypeEnum)
  entity_type?: DriverEntityTypeEnum;

  @ApiProperty({
    description: 'DOT number',
    example: 'DOT123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  dot_number?: string;

  @ApiProperty({
    description: 'MC number',
    example: 'MC654321',
    required: false,
  })
  @IsOptional()
  @IsString()
  mc_number?: string;

  @ApiProperty({
    description: 'D&B number',
    example: 'DDB123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  ddb_number?: string;

  @ApiProperty({
    description: 'MC authority number',
    example: 'MCA987654',
    required: false,
  })
  @IsOptional()
  @IsString()
  mc_authority_number?: string;

  @ApiProperty({
    description: 'SCAC code',
    example: 'SCAC',
    required: false,
  })
  @IsOptional()
  @IsString()
  scae?: string;

  @ApiProperty({
    description: 'Federal ID',
    example: '12-3456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  fedral_id?: string;

  @ApiProperty({
    description: 'Surety company',
    example: 'ABC Surety Co.',
    required: false,
  })
  @IsOptional()
  @IsString()
  surety_company?: string;

  @ApiProperty({
    description: 'Police number',
    example: 'POL123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  police_number?: string;

  @ApiProperty({
    description: 'Emergency contact name',
    example: 'Jane Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  emergency_contact_name?: string;

  @ApiProperty({
    description: 'Emergency contact number',
    example: '+1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  emergency_contact_number?: string;

  @ApiProperty({
    description: 'Emergency contact relation',
    example: 'Spouse',
    required: false,
  })
  @IsOptional()
  @IsString()
  emergency_contact_relation?: string;

  @ApiProperty({
    description: 'Highest level of education',
    example: 'High School',
    required: false,
  })
  @IsOptional()
  @IsString()
  highest_level_of_education?: string;

  @ApiProperty({
    description: 'Language proficiency',
    required: false,
  })
  @IsOptional()
  @IsString()
  language_proficiency?: string;

  @ApiProperty({
    description: 'Type of max motor vehicle record',
    example: 'Clean',
    required: false,
  })
  @IsOptional()
  @IsString()
  type_of_max_motor_vehicle_record?: string;

  @ApiProperty({
    description: 'Number of years max motor vehicle record',
    example: 5,
    required: false,
  })
  @IsOptional()
  @IsInt()
  no_of_years_max_motor_vehicle_record?: number;

  @ApiProperty({
    description: 'Business registration number',
    example: 'BRN123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  business_registration_number?: string;

  @ApiProperty({
    description: 'Operating authority number',
    example: 'OAN987654321',
    required: false,
  })
  @IsOptional()
  @IsString()
  operating_authority_number?: string;

  @ApiProperty({
    description: 'Insurance proof document URL or path',
    example: 'uploads/insurance/proof_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  insurance_proof?: string;

  @ApiProperty({
    description: 'Vehicle registration document URL or path',
    example: 'uploads/vehicle/registration_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  vehicle_registration?: string;

  @ApiProperty({
    description: 'Maintenance logs document URL or path',
    example: 'uploads/maintenance/logs_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  maintenance_logs?: string;

  @ApiProperty({
    description: 'Lease agreement document URL or path',
    example: 'uploads/lease/agreement_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  lease_agreement?: string;

  @ApiProperty({
    description: 'Company name',
    example: 'ABC Trucking Inc.',
    required: false,
  })
  @IsOptional()
  @IsString()
  company_name?: string;

  @ApiProperty({
    description: 'Employment eligibility form document URL or path',
    example: 'uploads/employment/i9_form_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  employment_eligibility_form?: string;

  @ApiProperty({
    description: 'Payroll form document URL or path',
    example: 'uploads/payroll/w4_form_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  payroll_form?: string;

  @ApiProperty({
    description: 'MVR check status (0 or 1)',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsInt()
  mvr_check?: number;

  @ApiProperty({
    description: 'MVR document URL or path',
    example: 'uploads/mvr/document_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  mvr_doc?: string;

  @ApiProperty({
    description: 'Drug consent check status (0 or 1)',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsInt()
  drug_concent_check?: number;

  @ApiProperty({
    description: 'Drug consent document URL or path',
    example: 'uploads/drug_consent/document_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  drug_concent_doc?: string;

  @ApiProperty({
    description: 'Medical card document URL or path',
    example: 'uploads/medical/card_12345.pdf',
    required: false,
  })
  @IsOptional()
  @IsString()
  medical_card?: string;

  @ApiProperty({
    description: 'Medical card expiry date',
    example: '2025-12-31',
    required: false,
  })
  @IsOptional()
  @IsString()
  medical_card_expiry?: string;

  @ApiProperty({
    description: 'Equipment experience description',
    example:
      '5 years of experience with flatbed trailers and refrigerated trucks',
    required: false,
  })
  @IsOptional()
  @IsString()
  equipment_experience?: string;

  // Boolean flags
  @ApiProperty({
    description: 'Is partner',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_partner?: boolean;

  @ApiProperty({
    description: 'Having sayrate business',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  having_sayrate_business?: boolean;

  @ApiProperty({
    description: 'Is released or failed drug test',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_released_or_failed_drug_test?: boolean;

  @ApiProperty({
    description: 'Is partner with Cervello',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_partner_with_cervello?: boolean;

  @ApiProperty({
    description: 'Is approved',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_approved?: boolean;

  @ApiProperty({
    description: 'Is company employee',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_company_employee?: boolean;

  @ApiProperty({
    description: 'Is active',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiProperty({
    description: 'Is able to work in USA',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_able_to_Work_in_USA?: boolean;

  @ApiProperty({
    description: 'Is able to work abroad',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_able_to_Work_abroad?: boolean;

  // Endorsement capabilities
  @ApiProperty({
    description: 'Can handle endorsement hazardous material',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_hazardous_material?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement tank vehicles',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_tank_vehicles?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement passengers vehicle',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_passengers_vehicle?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement school bus',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_school_bus?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement double type trailers',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_double_type_trailers?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement tank and hazardous',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_tank_and_hazardous?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement mammal',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_mammal?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement automatic',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  can_handle_endorsement_automatic?: boolean;

  @ApiProperty({
    description: 'Insurance provider name',
    example: 'ABC Insurance Co.',
    required: false,
  })
  @IsOptional()
  @IsString()
  insurance_provider?: string;

  @ApiProperty({
    description: 'Fuel tax registration number',
    example: 'FTR123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  fuel_tax_registration?: string;

  @ApiProperty({
    description: 'Authority number',
    example: 'AUTH789012',
    required: false,
  })
  @IsOptional()
  @IsString()
  authority_number?: string;

  @ApiProperty({
    description: 'National ID number',
    example: 'NID345678',
    required: false,
  })
  @IsOptional()
  @IsString()
  national_id?: string;
}
