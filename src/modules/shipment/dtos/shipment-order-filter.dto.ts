import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class ShipmentOrderFilterDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  shipment_type_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  dispatcher_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  customer_id?: number;
}
