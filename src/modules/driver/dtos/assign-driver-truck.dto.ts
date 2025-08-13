import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { DriverTypeEnum } from '../Enums/driver-type.enum';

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

  @ApiProperty({
    description: 'Assigned driver type',
  })
  @IsOptional()
  @IsEnum(DriverTypeEnum)
  assigned_driver_type?: DriverTypeEnum;
}
