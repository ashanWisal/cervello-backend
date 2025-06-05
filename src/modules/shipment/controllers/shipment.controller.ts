import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ShipmentService } from '../services/shipment.service';
import { Shipment } from '../entities/shipment.entity';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { CustomerOnly } from '@app/shared/helpers/roles.access';

@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) {}

  @Post()
  @CustomerOnly()
  async create(
    @Body() createShipmentDto: CreateShipmentDto,
  ): Promise<Shipment> {
    console.log('Create Shipment DTO:', createShipmentDto);
    return this.shipmentService.create(createShipmentDto);
  }

  @Get()
  findAll(@Req() req: any) {
    console.log('Request Headers:', req.user);
    return this.shipmentService.findAll({
      region_id: req?.user?.region_id,
      role: req?.user?.role,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shipmentService.findOne(+id);
  }
}
