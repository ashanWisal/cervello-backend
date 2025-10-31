import { CreateUserDto } from '@app/modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { DriverTypeEnum } from '../Enums/driver-type.enum';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsNotEmpty,
  ValidateIf,
  IsBoolean,
  IsInt,
  ValidateNested,
} from 'class-validator';

import { Type, Transform } from 'class-transformer';
import { CreateJobApplicantDto } from '@app/modules/job/dtos/create-job-applicant.dto';
import { CreateApplicantDto } from '@app/modules/job/dtos/create-applicant.dto';
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';
export class CreateDriverDto {
  @Type(() => CreateUserDto)
  @ApiProperty({
    description: 'A user associated with the driver',
    type: CreateUserDto,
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
  user?: CreateUserDto;

  @ApiProperty({
    description: 'A job applicant associated with the driver',
    type: CreateJobApplicantDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateJobApplicantDto)
  job_applicant?: CreateJobApplicantDto;

  @ApiProperty({
    description: 'An applicant associated with the driver',
    type: CreateApplicantDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateApplicantDto)
  applicant?: CreateApplicantDto;

  @ApiProperty({
    description: 'Type of driver',
    enum: DriverTypeEnum,
    required: true,
  })
  @IsEnum(DriverTypeEnum)
  @IsNotEmpty()
  driver_type: DriverTypeEnum;

  // Common fields across all driver types
  @ApiProperty({
    description: 'Highest level of education',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  highest_level_of_education: string;

  @ApiProperty({
    description: 'Language proficiency',
    required: false,
  })
  @IsOptional()
  @IsString()
  language_proficiency?: string;

  // Motor vehicle record fields
  @ApiProperty({
    description: 'Type of max motor vehicle record',
    required: false,
  })
  @IsOptional()
  @IsString()
  type_of_max_motor_vehicle_record?: string;

  @ApiProperty({
    description: 'Number of years max motor vehicle record',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  no_of_years_max_motor_vehicle_record?: number;

  // Work eligibility fields
  @ApiProperty({
    description: 'Whether the driver has been released or failed a drug test',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  is_released_or_failed_drug_test?: boolean;

  @ApiProperty({
    description: 'Whether the driver is able to work in USA',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  is_able_to_Work_in_USA?: boolean;

  @ApiProperty({
    description: 'Whether the driver is able to work abroad',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  is_able_to_Work_abroad?: boolean;

  // Owner Operator specific fields
  @ApiProperty({
    description: 'DOT Number - Required for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsString()
  @IsNotEmpty()
  dot_number?: string;

  @ApiProperty({
    description:
      'D&B Number - Required for Owner Operators and Lease Own drivers',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  @IsNotEmpty()
  ddb_number?: string;

  @ApiProperty({
    description:
      'MC Authority Number - Required for Owner Operators and Lease Own drivers',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  @IsNotEmpty()
  mc_authority_number?: string;

  @ApiProperty({
    description: 'SCAC - Required for Owner Operators and Lease Own drivers',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  scae?: string;

  @ApiProperty({
    description:
      'Federal ID (EIN) - Required for Owner Operators and Lease Own drivers',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  @IsNotEmpty()
  federal_id?: string;

  @ApiProperty({
    description:
      'Surety Company - Required for Owner Operators and Lease Own drivers',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  @IsNotEmpty()
  surety_company?: string;

  @ApiProperty({
    description:
      'Police Number - Required for Owner Operators and Lease Own drivers',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  @IsNotEmpty()
  police_number?: string;

  @ApiProperty({
    description: 'Entity Type - Required for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsString()
  @IsNotEmpty()
  entity_type?: string;

  // W2 specific fields
  @ApiProperty({
    description: 'MC Number - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsString()
  @IsNotEmpty()
  mc_number?: string;

  @ApiProperty({
    description: 'Emergency Contact Name - Optional for W2 drivers',
    required: false,
  })
  @IsOptional()
  @IsString()
  emergency_contact_name?: string;

  @ApiProperty({
    description: 'Emergency Contact Number - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsString()
  @IsNotEmpty()
  emergency_contact_number?: string;

  @ApiProperty({
    description: 'Emergency Contact Relation - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsString()
  @IsNotEmpty()
  emergency_contact_relation?: string;

  @ApiProperty({
    description: 'Is Company Employee - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  is_company_employee?: boolean;

  // Questionnaire fields
  @ApiProperty({
    description: 'Q1: Urinalysis',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q1_urinalysis?: boolean;

  @ApiProperty({
    description: 'Q2: Medical conditions',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q2_medical_conditions?: boolean;

  @ApiProperty({
    description: 'Q3: Clean driving record',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q3_clean_driving_record?: boolean;

  @ApiProperty({
    description: 'Q4: Able to lift',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q4_able_to_lift?: boolean;

  @ApiProperty({
    description: 'Q5: Able to sit',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q5_able_to_sit?: boolean;

  @ApiProperty({
    description: 'Q6: English proficiency',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q6_english_proficiency?: boolean;

  @ApiProperty({
    description: 'Q7: Night shifts',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q7_night_shifts?: boolean;

  @ApiProperty({
    description: 'Q8: Hazardous materials',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q8_hazardous_materials?: boolean;

  @ApiProperty({
    description: 'Q9: Refrigerated transport',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  q9_refrigerated_transport?: boolean;

  // Endorsement capabilities
  @ApiProperty({
    description: 'Can handle endorsement hazardous material',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_hazardous_material?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement tank vehicles',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_tank_vehicles?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement passenger vehicle',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_passenger_vehicle?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement passengers vehicle',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_passengers_vehicle?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement school bus',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_school_bus?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement double type trailers',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_double_type_trailers?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement tank and hazardous',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_tank_and_hazardous?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement manual transmission',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_manual?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement automatic transmission',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_automatic?: boolean;

  @ApiProperty({
    description: 'Can handle endorsement mammal',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  can_handle_endorsement_mammal?: boolean;

  @ApiProperty({
    description: 'Document metadata for file uploads',
    required: false,
  })
  @IsOptional()
  documentsMeta?: string;

  // Owner Operator specific documents
  @ApiProperty({
    description: 'Proof of Vehicle Insurance - Required for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsOptional()
  proof_of_vehicle_insurance?: Express.Multer.File;

  // @ApiProperty({
  //   description: 'Maintenance Logs - Optional for Owner Operators',
  //   required: false,
  // })
  // @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  // @IsOptional()
  // maintenance_logs?: Express.Multer.File;

  @ApiProperty({
    description: 'IFTA Registration - Optional for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsOptional()
  ifta_registration?: Express.Multer.File;

  @ApiProperty({
    description: 'W-9 Form - Required for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsOptional()
  w9_form?: Express.Multer.File;

  @ApiProperty({
    description: 'Operating Authority Docs - Required for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsOptional()
  operating_authority_docs?: Express.Multer.File;

  @ApiProperty({
    description: 'Vehicle Registration - Required for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsOptional()
  vehicle_registration?: Express.Multer.File;

  @ApiProperty({
    description: 'Other Document - Optional for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsOptional()
  other_document?: Express.Multer.File;

  // W2 specific documents
  @ApiProperty({
    description: 'W-4 Form - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsOptional()
  w4_form?: Express.Multer.File;

  @ApiProperty({
    description: 'DOT Medical Card - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsOptional()
  dot_medical_card?: Express.Multer.File;

  @ApiProperty({
    description: 'I-9 Employment Eligibility - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsOptional()
  i9_employment_eligibility?: Express.Multer.File;

  // Lease Own specific documents
  @ApiProperty({
    description: 'Truck Registration - Required for Lease Own drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.LEASE_OWN)
  @IsOptional()
  truck_registration?: Express.Multer.File;

  @ApiProperty({
    description: 'Lease Agreement - Required for Lease Own drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.LEASE_OWN)
  @IsOptional()
  lease_agreement?: Express.Multer.File;

  @ApiProperty({
    description:
      'Lease Proof of Vehicle Insurance - Required for Lease Own drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.LEASE_OWN)
  @IsOptional()
  lease_proof_of_vehicle_insurance?: Express.Multer.File;

  @ApiProperty({
    description: 'Lease Maintenance Logs - Required for Lease Own drivers',
    required: false,
  })
  // @ValidateIf((o) => o.driver_type === DriverTypeEnum.LEASE_OWN)
  @IsOptional()
  lease_maintenance_logs?: Express.Multer.File;

  @ApiProperty({
    description: 'Lease W-9 Form - Required for Lease Own drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.LEASE_OWN)
  @IsOptional()
  lease_w9_form?: Express.Multer.File;

  @ApiProperty({
    description: 'Lease IFTA Registration - Optional for Lease Own drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.LEASE_OWN)
  @IsOptional()
  lease_ifta_registration?: Express.Multer.File;

  @ApiProperty({
    description: 'Lease Other Document - Optional for Lease Own drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.LEASE_OWN)
  @IsOptional()
  lease_other_document?: Express.Multer.File;

  // License fields (common for all driver types)
  @ApiProperty({
    description: 'License number',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_number?: string;

  @ApiProperty({
    description: 'License expiry date',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_expiry_date?: string;

  @ApiProperty({
    description: 'License country',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_country?: string;

  @ApiProperty({
    description: 'License state',
    required: false,
  })
  @IsOptional()
  @IsString()
  license_state?: string;

  @ApiProperty({
    description: 'CDL class type',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_class_type?: string;

  @ApiProperty({
    description: 'CDL experience',
    required: false,
  })
  @IsOptional()
  @IsString()
  cdl_experience?: string;

  @IsOptional()
  @IsEnum(LicenseTypeEnum)
  license_type?: LicenseTypeEnum;

  @ApiProperty({
    description: 'Array of CDL endorsements',
    type: [String],
    required: false,
    example: ['H', 'N', 'T'],
  })
  @IsOptional()
  endorsements?: string[];

  @ApiProperty({
    description: 'CDL front image URL or path',
    required: false,
    example: 'uploads/cdl/front_12345.jpg',
  })
  @IsOptional()
  @IsString()
  cdl_front_image?: string;

  @ApiProperty({
    description: 'Business registration number',
    required: false,
    example: 'BRN123456789',
  })
  @IsOptional()
  @IsString()
  business_registration_number?: string;

  @ApiProperty({
    description: 'Operating authority number',
    required: false,
    example: 'OAN987654321',
  })
  @IsOptional()
  @IsString()
  operating_authority_number?: string;

  @ApiProperty({
    description: 'Insurance proof document URL or path',
    required: false,
    example: 'uploads/insurance/proof_12345.pdf',
  })
  @IsOptional()
  @IsString()
  insurance_proof?: string;

  // @ApiProperty({
  //   description: 'Vehicle registration document URL or path',
  //   required: false,
  //   example: 'uploads/vehicle/registration_12345.pdf',
  // })
  // @IsOptional()
  // @IsString()
  // vehicle_registration?: string;

  // @ApiProperty({
  //   description: 'Maintenance logs document URL or path',
  //   required: false,
  //   example: 'uploads/maintenance/logs_12345.pdf',
  // })
  // @IsOptional()
  // @IsString()
  // maintenance_logs?: string;

  // @ApiProperty({
  //   description: 'Lease agreement document URL or path',
  //   required: false,
  //   example: 'uploads/lease/agreement_12345.pdf',
  // })
  // @IsOptional()
  // @IsString()
  // lease_agreement?: string;

  @ApiProperty({
    description: 'Company name',
    required: false,
    example: 'ABC Trucking Inc.',
  })
  @IsOptional()
  @IsString()
  company_name?: string;

  @ApiProperty({
    description: 'Employment eligibility form document URL or path',
    required: false,
    example: 'uploads/employment/i9_form_12345.pdf',
  })
  @IsOptional()
  @IsString()
  employment_eligibility_form?: string;

  @ApiProperty({
    description: 'Payroll form document URL or path',
    required: false,
    example: 'uploads/payroll/w4_form_12345.pdf',
  })
  @IsOptional()
  @IsString()
  payroll_form?: string;

  @ApiProperty({
    description: 'MVR check status (0 or 1)',
    required: false,
    example: 1,
  })
  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value) : value))
  @IsInt()
  mvr_check?: number;

  @ApiProperty({
    description: 'MVR document URL or path',
    required: false,
    example: 'uploads/mvr/document_12345.pdf',
  })
  @IsOptional()
  @IsString()
  mvr_doc?: string;

  @ApiProperty({
    description: 'Drug consent check status (0 or 1)',
    required: false,
    example: 1,
  })
  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value) : value))
  @IsInt()
  drug_concent_check?: number;

  @ApiProperty({
    description: 'Drug consent document URL or path',
    required: false,
    example: 'uploads/drug_consent/document_12345.pdf',
  })
  @IsOptional()
  @IsString()
  drug_concent_doc?: string;

  @ApiProperty({
    description: 'Medical card document URL or path',
    required: false,
    example: 'uploads/medical/card_12345.pdf',
  })
  @IsOptional()
  @IsString()
  medical_card?: string;

  @ApiProperty({
    description: 'Medical card expiry date',
    required: false,
    example: '2025-12-31',
  })
  @IsOptional()
  @IsString()
  medical_card_expiry?: string;

  @ApiProperty({
    description: 'Equipment experience description',
    required: false,
    example:
      '5 years of experience with flatbed trailers and refrigerated trucks',
  })
  @IsOptional()
  @IsString()
  equipment_experience?: string;
}
