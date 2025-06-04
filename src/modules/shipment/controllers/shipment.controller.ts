import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ShipmentService } from '../services/shipment.service';
import { Shipment } from '../entities/shipment.entity';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';

@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) {}

  @Post()
  async create(
    @Body() createShipmentDto: CreateShipmentDto,
  ): Promise<Shipment> {
    console.log('Create Shipment DTO:', createShipmentDto);
    return this.shipmentService.create(createShipmentDto);
  }

  @Get()
  findAll() {
    return this.shipmentService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shipmentService.findOne(+id);
  }
}
