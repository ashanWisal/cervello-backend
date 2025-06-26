import { IsNumber, IsOptional } from 'class-validator';

export class ShipmentOrderFilterDto {
  @IsOptional()
  @IsNumber()
  shipment_type_id?: number;

  @IsOptional()
  @IsNumber()
  dispatcher_id?: number;

  @IsOptional()
  @IsNumber()
  customer_id?: number;
}
