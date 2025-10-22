import { ApiProperty } from '@nestjs/swagger';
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
import { TransmissionEnum } from '../enums/transmission.enum';
import { TruckTypeEnum } from '../enums/truck-type.enum';

export class CreateTruckDto {
  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unique identifier of the user who created the truck',
    required: false,
  })
  created_by: number;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Unique identifier of the user who last updated the truck',
    required: false,
  })
  updated_by?: number;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'Driver ID assigned to the truck',
    required: false,
  })
  assigned_driver_id?: number;

  @IsOptional()
  @IsEnum(TruckTypeEnum)
  @ApiProperty({
    description: 'Type of truck',
    enum: TruckTypeEnum,
    required: false,
  })
  truck_type?: TruckTypeEnum;

  @IsNotEmpty()
  @ApiProperty({
    description: 'Weight capacity of the truck',
    example: 45000,
  })
  weight_capacity: number;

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

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Interior unit of measurement (e.g., feet, meters)',
    example: 'feet',
    required: false,
  })
  interior_unit?: string;

  @IsNotEmpty()
  @ApiProperty({
    description: 'Interior length of the truck',
    example: 20,
  })
  interior_length: number;

  @IsNotEmpty()
  @ApiProperty({
    description: 'Interior width of the truck',
    example: 8,
  })
  interior_width: number;

  @IsNotEmpty()
  @ApiProperty({
    description: 'Interior height of the truck',
    example: 8.5,
  })
  interior_height: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Exterior unit of measurement (e.g., feet, meters)',
    example: 'feet',
    required: false,
  })
  exterior_unit?: string;

  @IsOptional()
  @ApiProperty({
    description: 'Exterior length of the truck',
    example: 24,
    required: false,
  })
  exterior_length?: number;

  @IsOptional()
  @ApiProperty({
    description: 'Exterior width of the truck',
    example: 8.5,
    required: false,
  })
  exterior_width?: number;

  @IsOptional()
  @ApiProperty({
    description: 'Exterior height of the truck',
    example: 9,
    required: false,
  })
  exterior_height?: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Make (brand) of the truck' })
  make?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Model of the truck' })
  model?: string;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  @ApiProperty({ description: 'Year the truck was manufactured' })
  year?: number;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a drop trailer' })
  is_drop_trailer: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has chains' })
  has_chains: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has doubles' })
  has_doubles: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a lift gate' })
  is_lift_gate: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has traps' })
  has_traps: boolean;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the truck complies with carbon regulations',
  })
  has_carbon_complaint: boolean;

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
  has_material_equipment: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a sand blower' })
  has_sand_blower: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @ApiProperty({
    description: 'Other additional information about the truck',
    required: false,
    maxLength: 1000,
  })
  other?: string;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a cargo straps' })
  has_cargo_straps: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a pallet jack' })
  has_pallet_jack: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the truck has a dolly' })
  has_dolley: boolean;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the truck has a furniture pads blankets',
  })
  has_furniture_pads_blankets: boolean;
}
