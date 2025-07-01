import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { AvailabilityStatusEnum } from '../enums/availability-status.enum';
import { TrailerTypeEnum } from '../enums/trailer-type.enum';
import { TransmissionEnum } from '../enums/transmission.enum';
import { TruckTypeEnum } from '../enums/truck-type.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTruckDto {
  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unique identifier of the user who created the truck',
    required: false,
  })
  created_by: number;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  @ApiProperty({
    description: 'Role of the user who created the truck',
    enum: UserRoleEnum,
    required: false,
  })
  created_by_role: UserRoleEnum;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unique identifier of the user who last updated the truck',
    required: false,
  })
  updated_by?: number;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  @ApiProperty({
    description: 'Role of the user who last updated the truck',
    enum: UserRoleEnum,
    required: false,
  })
  updated_by_role?: UserRoleEnum;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Driver ID assigned to the truck',
    required: false,
  })
  assigned_driver_id?: number;

  @IsEnum(TruckTypeEnum)
  @ApiProperty({ description: 'Type of truck', enum: TruckTypeEnum })
  truck_type: TruckTypeEnum;

  @IsEnum(TrailerTypeEnum)
  @ApiProperty({
    description: 'Type of trailer attached to the truck',
    enum: TrailerTypeEnum,
  })
  trailer_type: TrailerTypeEnum;

  @IsEnum(TransmissionEnum)
  @ApiProperty({
    description: 'Transmission type of the truck',
    enum: TransmissionEnum,
  })
  transmission: TransmissionEnum;

  @IsEnum(AvailabilityStatusEnum)
  @ApiProperty({
    description: 'Availability status of the truck',
    enum: AvailabilityStatusEnum,
  })
  availability_status: AvailabilityStatusEnum;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Truck registration number' })
  truck_reg_no: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Make (brand) of the truck' })
  make: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Model of the truck' })
  model: string;

  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'Year the truck was manufactured' })
  year: number;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a drop trailer' })
  is_drop_trailer: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has chains' })
  is_have_chains: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has doubles' })
  is_have_doubles: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a lift gate' })
  is_lift_gate: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has traps' })
  is_have_traps: boolean;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the truck complies with carbon regulations',
  })
  is_have_carbon_complaint: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck is a company vehicle' })
  is_company_vehicle: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck is a Conestoga type' })
  is_conestoga: boolean;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the truck supports floating gears',
  })
  can_float: boolean;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the truck has material handling equipment',
  })
  have_material_equipment: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a sand blower' })
  have_sand_blower: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @ApiProperty({
    description: 'Other additional information about the truck',
    required: false,
    maxLength: 1000,
  })
  other?: string;
}
