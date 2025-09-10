import { IsOptional, IsDateString, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';

export class OrdersQueryDto {
  @ApiProperty({
    description: 'Filter orders by delivery status',
    enum: DeliveryStatusEnum,
    required: false,
    example: DeliveryStatusEnum.IN_PROGRESS,
  })
  @IsOptional()
  @IsEnum(DeliveryStatusEnum)
  order_status?: DeliveryStatusEnum;

  @ApiProperty({
    description: 'Start date for filtering orders',
    type: String,
    format: 'date',
    required: false,
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiProperty({
    description: 'End date for filtering orders',
    type: String,
    format: 'date',
    required: false,
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiProperty({
    description: 'Page number for pagination',
    type: Number,
    required: false,
    minimum: 1,
    default: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    type: Number,
    required: false,
    minimum: 1,
    maximum: 100,
    default: 10,
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiProperty({
    description: 'Filter orders by shipment type ID',
    type: Number,
    required: false,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  shipment_type_id?: number;
}
