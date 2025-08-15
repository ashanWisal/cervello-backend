import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { NegotiationEnum } from '../enums/negotiation-status.enum';

export class ShipmentOrderFilterDto {
  @IsOptional()
  @IsNumber()
  shipment_type_id?: number;

  @IsOptional()
  // @IsNumber()
  dispatcher_id?: number | string;

  @IsOptional()
  // @IsNumber()
  customer_id?: number | string;

  @IsOptional()
  @IsEnum(NegotiationEnum)
  negotiating_status?: NegotiationEnum;

  @IsOptional()
  assignee_id?: string | number | null;

  @IsOptional()
  driver_id?: string | number | null;

  @IsOptional()
  quotation_manager_id?: string | number | null;
}
