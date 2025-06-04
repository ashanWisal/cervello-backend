import { Body, Controller, Post } from '@nestjs/common';
import { ShipmentService } from '../services/shipment.service';
import { Shipment } from '../entities/shipment.entity';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';

@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentsService: ShipmentService) {}

  @Post()
  async create(
    @Body() createShipmentDto: CreateShipmentDto,
  ): Promise<Shipment> {
    console.log('Create Shipment DTO:', createShipmentDto);
    return this.shipmentsService.create(createShipmentDto);
  }
}
