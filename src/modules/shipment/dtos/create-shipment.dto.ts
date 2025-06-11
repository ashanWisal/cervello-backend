import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { NegotiationEnum } from '../enums/negotiation.enum';
import { Type } from 'class-transformer';
import { CreatePackageDto } from './create-package.dto';

export class CreateShipmentDto {
  @IsNumber()
  pickup_country_id: number;

  @IsOptional()
  @IsNumber()
  drop_off_country_id?: number;

  @IsOptional()
  @IsString()
  reference_number?: string;

  @IsOptional()
  @IsString()
  pickup_location?: string;

  @IsOptional()
  @IsString()
  drop_off_location?: string;

  @IsOptional()
  @IsString()
  pickup_company_name?: string;

  @IsOptional()
  @IsNumber()
  total_pieces?: number;

  @IsOptional()
  @IsNumber()
  total_weight?: number;

  @IsOptional()
  @IsNumber()
  total_volume?: number;

  @IsOptional()
  @IsNumber()
  loading_meters?: number;

  @IsOptional()
  pickup_date?: Date;

  @IsOptional()
  @IsNumber()
  quote_amount?: number;

  @IsOptional()
  @IsNumber()
  accessorial_charges?: number;

  @IsOptional()
  @IsBoolean()
  is_quotation_accepted?: boolean;

  @IsOptional()
  @IsEnum(NegotiationEnum)
  is_negotiating?: NegotiationEnum;

  @IsNumber()
  shipment_type_id: number;

  @IsOptional()
  @IsNumber()
  shipment_category_id?: number;

  @IsNumber()
  customer_id: number;

  @IsOptional()
  @IsNumber()
  shipment_order_id?: number;

  @ValidateNested({ each: true })
  @Type(() => CreatePackageDto)
  @IsOptional()
  packages?: CreatePackageDto[];
}
