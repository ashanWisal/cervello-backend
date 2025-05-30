// src/shipment/type/type.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { CreateTypeDto } from './dto/create-type.dto';
import { UpdateTypeDto } from './dto/update-type.dto';
import { ShipmentTypeService } from './shipment_type.service';

@Controller('shipment-types')
export class ShipmentTypeController {
  constructor(private readonly shipmentTypeService: ShipmentTypeService) {}

  @Post()
  create(@Body() dto: CreateTypeDto) {
    return this.shipmentTypeService.create(dto);
  }

  @Get()
  findAll() {
    return this.shipmentTypeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shipmentTypeService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTypeDto) {
    return this.shipmentTypeService.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shipmentTypeService.remove(+id);
  }
}
