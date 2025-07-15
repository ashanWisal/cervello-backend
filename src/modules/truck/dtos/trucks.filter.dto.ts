import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { AvailabilityStatusEnum } from '../enums/availability-status.enum';
import { TrailerTypeEnum } from '../enums/trailer-type.enum';
import { TransmissionEnum } from '../enums/transmission.enum';
import { TruckTypeEnum } from '../enums/truck-type.enum';

export class TruckFilterDto {
  @ApiPropertyOptional({
    type: Number,
    description: 'Company vehicle or not (0 or 1)',
  })
  @IsOptional()
  @IsIn([0, 1])
  @Type(() => Number)
  is_company_vehicle?: number;

  @IsOptional()
  @IsEnum(TruckTypeEnum)
  truck_type?: TruckTypeEnum;

  @IsOptional()
  @IsEnum(TrailerTypeEnum)
  trailer_type?: TrailerTypeEnum;

  @IsOptional()
  @IsEnum(TransmissionEnum)
  transmission?: TransmissionEnum;

  @IsOptional()
  @IsEnum(AvailabilityStatusEnum)
  availability_status?: AvailabilityStatusEnum;

  @IsOptional()
  @IsString()
  make?: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsNumber()
  year?: number;

  @IsOptional()
  @IsBoolean()
  is_drop_trailer?: boolean;

  @IsOptional()
  @IsBoolean()
  has_chains?: boolean;

  @IsOptional()
  @IsBoolean()
  has_doubles?: boolean;

  @IsOptional()
  @IsBoolean()
  is_lift_gate?: boolean;

  @IsOptional()
  @IsBoolean()
  has_traps?: boolean;

  @IsOptional()
  @IsBoolean()
  has_carbon_complaint?: boolean;

  @IsOptional()
  @IsBoolean()
  is_conestoga?: boolean;

  @IsOptional()
  @IsBoolean()
  can_float?: boolean;

  @IsOptional()
  @IsBoolean()
  has_material_equipment?: boolean;

  @IsOptional()
  @IsBoolean()
  has_sand_blower?: boolean;

  @IsOptional()
  @IsString()
  truck_reg_no?: string;

  @IsOptional()
  @IsNumber()
  assigned_driver_id?: number;
}
