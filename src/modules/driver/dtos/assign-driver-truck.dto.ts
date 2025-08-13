import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class AssignDriverTruckDto {
  @ApiProperty({
    description: 'Truck id assign to shipment order',
  })
  @IsOptional()
  truck_id?: number;

  @ApiProperty({
    description: 'Driver id assign to shipment order',
  })
  @IsOptional()
  driver_id?: number;
}
