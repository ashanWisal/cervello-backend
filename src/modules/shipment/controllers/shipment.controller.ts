import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { Shipment } from '../entities/shipment.entity';
import { ShipmentService } from '../services/shipment.service';
import { CustomerOnly } from '@app/shared/helpers/roles.access';

@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) {}

  @Post()
  @CustomerOnly()
  async create(@Body() dto: CreateShipmentDto): Promise<Shipment> {
    console.log('Create Shipment DTO:', dto);
    return await this.shipmentService.create(dto);
  }

  @Get()
  async findAll(@Req() req: any) {
    console.log('Request Headers:', req.user);
    return await this.shipmentService.findAll({
      region_id: req?.user?.region_id,
      role: req?.user?.role,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.shipmentService.findOne(+id);
  }
}
