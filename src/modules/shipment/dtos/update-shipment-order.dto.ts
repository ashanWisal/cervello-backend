import { PartialType } from '@nestjs/mapped-types';
import { CreateShipmentOrderDto } from './create-shipment-order.dto';

export class UpdateShipmentOrderDto extends PartialType(
  CreateShipmentOrderDto,
) {}
