import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import { Transform } from 'class-transformer';

export class UpdateShipmentOrderDto {
  // @ApiProperty({
  //   description: 'ID of the associated shipment',
  //   example: 101,
  // })
  // @IsOptional()
  // @IsNumber()
  // shipment_id: number;

  @ApiProperty({
    description: 'ID of the dispatcher assigned to this order',
    example: 22,
  })
  @IsOptional()
  @IsNumber()
  dispatcher_id?: number;

  @ApiProperty({
    description: 'ID of the driver assigned to this order',
    example: 45,
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => (value === '' ? null : value))
  driver_id?: number;

  @ApiProperty({
    description: 'ID of the person assigned to this order (if any)',
    example: 12,
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => (value === '' ? null : value))
  assignee_id?: number;

  @ApiProperty({
    description: 'ID of the truck assigned to this shipment order',
    example: 5,
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => (value === '' ? null : value))
  truck_id?: number;

  @ApiProperty({
    description: 'Type of driver assigned',
    example: DriverTypeEnum.OWNER_OPERATOR,
    enum: DriverTypeEnum,
  })
  @IsOptional()
  @IsEnum(DriverTypeEnum)
  assigned_driver_type?: DriverTypeEnum;

  @ApiProperty({
    description: 'Current delivery status of the shipment order',
    example: DeliveryStatusEnum.PENDING,
    enum: DeliveryStatusEnum,
  })
  @IsOptional()
  @IsEnum(DeliveryStatusEnum)
  delivery_status: DeliveryStatusEnum;

  @ApiProperty({
    description: 'Overall order status',
    example: DeliveryStatusEnum.DELIVERED,
    enum: DeliveryStatusEnum,
  })
  @IsOptional()
  @IsEnum(DeliveryStatusEnum)
  order_status?: DeliveryStatusEnum;

  @ApiProperty({
    description: 'Date when the shipment was dispatched (ISO 8601 format)',
    example: '2025-07-03T08:30:00Z',
  })
  @IsOptional()
  @IsDateString()
  dispatched_date?: string;

  @ApiProperty({
    description: 'Estimated date of delivery (ISO 8601 format)',
    example: '2025-07-05T17:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  estimated_delivery_date?: string;

  @ApiProperty({
    description: 'Mode of transport for the shipment',
    example: 'Truck',
  })
  @IsOptional()
  @IsString()
  mode_of_transport?: string;

  @ApiProperty({
    description: 'Additional notes or comments about the order',
    example: 'Handle with care. Fragile items included.',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Issues related to the shipment order, if any',
    example: 'Delay due to weather conditions',
  })
  @IsOptional()
  @IsString()
  issues?: string;

  @ApiProperty({
    description: 'Upload Move Receipt for shipment order',
    example: 'image_url_or_base64_string',
  })
  @IsOptional()
  @IsString()
  receipt?: string;
}
