import { CreateUserDto } from '@app/modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { DriverTypeEnum } from '../Enums/driver-type.enum';
import { DriverEntityTypeEnum } from '../Enums/driver-entity-type.enum';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsNotEmpty,
  ValidateIf,
  IsInt,
  IsBoolean,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';
import { CreateApplicantDto } from '@app/modules/job/dtos/create-applicant.dto';
import { CreateJobApplicantDto } from '@app/modules/job/dtos/create-job-applicant.dto';
import { CreateDriverDocumentMetaDto } from './create-driver-docment.dto';

export class CreateDriverDto {
  @Type(() => CreateUserDto)
  @ApiProperty({
    description: 'A user associated with the driver',
    type: CreateUserDto,
    required: false,
  })
  @IsOptional()
  user?: CreateUserDto;

  @Type(() => CreateApplicantDto)
  @ApiProperty({
    description: 'An applicant associated with the driver',
    type: CreateApplicantDto,
    required: false,
  })
  @IsOptional()
  applicant?: CreateApplicantDto;

  @Type(() => CreateJobApplicantDto)
  @ApiProperty({
    description: 'Job applicant associated with the job and applicant',
    type: CreateJobApplicantDto,
    required: false,
  })
  @IsOptional()
  job_applicant?: CreateJobApplicantDto;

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
    description: 'DOT Number - Required for Owner Operators',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsString()
  @IsNotEmpty()
  dot_number?: string;

  @ApiProperty({
    description: 'MC Number - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsString()
  @IsNotEmpty()
  mc_number?: string;

  @ApiProperty({
    description: 'D&B Number',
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
    description: 'MC Authority Number',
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
    description: 'SCAC',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  @IsNotEmpty()
  scale?: string;

  @ApiProperty({
    description: 'Federal ID (EIN)',
    required: false,
  })
  @ValidateIf(
    (o) =>
      o.driver_type === DriverTypeEnum.OWNER_OPERATOR ||
      o.driver_type === DriverTypeEnum.LEASE_OWN,
  )
  @IsString()
  @IsNotEmpty()
  fedral_id?: string;

  @ApiProperty({
    description: 'Surety Company',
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
    description: 'Surety Policy Number',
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
    description: 'Emergency Contact Number - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsString()
  @IsNotEmpty()
  emergency_contact_number?: string;

  @ApiProperty({
    description: 'Emergency Contact Relationship - Required for W2 drivers',
    required: false,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.W2)
  @IsString()
  @IsNotEmpty()
  emergency_contact_relation?: string;

  @ApiProperty({
    description: 'Identify driver whether he is company employee or not',
    required: false,
  })
  @IsOptional()
  is_company_employee?: boolean;

  @ApiProperty({
    description: 'Entity Type - Required for Owner Operators',
    required: false,
    enum: DriverEntityTypeEnum,
  })
  @ValidateIf((o) => o.driver_type === DriverTypeEnum.OWNER_OPERATOR)
  @IsEnum(DriverEntityTypeEnum)
  @IsNotEmpty()
  entity_type?: DriverEntityTypeEnum;

  // Motor Vehicle Record fields
  @ApiProperty({
    description: 'Type of Max Motor Vehicle Record',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  type_of_max_motor_vehicle_recond: string;

  @ApiProperty({
    description: 'Number of years for Max Motor Vehicle Record',
    required: true,
  })
  @IsInt()
  @IsNotEmpty()
  no_of_years_max_motor_vehicle_recond: number;

  // Drug Test fields
  @ApiProperty({
    description: 'Whether the driver has refused or failed a drug test',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  is_released_or_failed_drug_test: boolean;

  // Certification questions
  @ApiProperty({
    description: 'Ability to work in the USA',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  is_able_to_Work_in_USA: boolean;

  @ApiProperty({
    description: 'Ability to work abroad',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  is_able_to_Work_abroad: boolean;

  @ApiProperty({
    description: 'Able to pass random employment urinalysis',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q1_urinalysis: boolean;

  @ApiProperty({
    description: 'Medical conditions preventing work',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q2_medical_conditions: boolean;

  @ApiProperty({
    description: 'Clean driving record/MVR',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q3_clean_driving_record: boolean;

  @ApiProperty({
    description: 'Able to lift 50lbs',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q4_able_to_lift: boolean;

  @ApiProperty({
    description: 'Able to sit for long periods',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q5_able_to_sit: boolean;

  @ApiProperty({
    description: 'Able to read, write, and speak English',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q6_english_proficiency: boolean;

  @ApiProperty({
    description: 'Willing to work night shifts',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q7_night_shifts: boolean;

  @ApiProperty({
    description: 'Experience with hazardous materials',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q8_hazardous_materials: boolean;

  @ApiProperty({
    description: 'Experience with refrigerated transportation',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  q9_refrigerated_transport: boolean;

  // Endorsements
  @ApiProperty({
    description: 'Hazardous Materials endorsement',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_hazardous_material: boolean;

  @ApiProperty({
    description: 'Tank Vehicles endorsement',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_tank_vehicles: boolean;

  @ApiProperty({
    description: 'Passengers Vehicle endorsement',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_passengers_vehicle: boolean;

  @ApiProperty({
    description: 'School Bus endorsement',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_school_bus: boolean;

  @ApiProperty({
    description: 'Double Type Trailers endorsement',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_double_type_trailers: boolean;

  @ApiProperty({
    description: 'Tank and Hazardous endorsement',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_tank_and_hazardous: boolean;

  @ApiProperty({
    description: 'Manual transmission experience',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_mammal: boolean;

  @ApiProperty({
    description: 'Automatic transmission experience',
    required: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  can_handle_endorsement_automatic: boolean;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateDriverDocumentMetaDto)
  documentsMeta?: string;
}
