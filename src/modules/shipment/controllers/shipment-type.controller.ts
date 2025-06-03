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
import { ShipmentTypeService } from '../services/shipment-type.service';
import { CreateTypeDto } from '../dtos/create-type.dto';
import { UpdateTypeDto } from '../dtos/update-type.dto';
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
