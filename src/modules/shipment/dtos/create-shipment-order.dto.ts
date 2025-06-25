import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateShipmentOrderDto {
  @IsNumber()
  shipment_id: number;

  @IsOptional()
  @IsNumber()
  dispatcher_id?: number;

  @IsNumber()
  quotation_manager_id?: number;

  @IsOptional()
  @IsNumber()
  driver_id?: number;

  @IsOptional()
  @IsNumber()
  assignee_id?: number;

  @IsOptional()
  @IsNumber()
  truck_id?: number;

  @IsOptional()
  @IsEnum(DriverTypeEnum)
  assigned_driver_type?: DriverTypeEnum;

  @IsOptional()
  @IsEnum(DeliveryStatusEnum)
  delivery_status: DeliveryStatusEnum;

  @IsOptional()
  @IsEnum(DeliveryStatusEnum)
  order_status?: DeliveryStatusEnum;

  @IsOptional()
  @IsDateString()
  dispatched_date?: string;

  @IsOptional()
  @IsDateString()
  estimated_delivery_date?: string;

  @IsOptional()
  @IsString()
  mode_of_transport?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
