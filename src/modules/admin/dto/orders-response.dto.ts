import { ApiProperty } from '@nestjs/swagger';
import { ShipmentOrder } from '../../shipment/entities/shipment-order.entity';

export class OrdersResponseDto {
  @ApiProperty({
    description: 'List of shipment orders',
    type: [ShipmentOrder],
  })
  orders: ShipmentOrder[];

  @ApiProperty({
    description: 'Total number of orders matching the criteria',
    type: Number,
    example: 150,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    type: Number,
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    type: Number,
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    type: Number,
    example: 15,
  })
  totalPages: number;
}
