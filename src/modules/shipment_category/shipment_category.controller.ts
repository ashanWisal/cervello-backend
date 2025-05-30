// src/category/category.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ShipmentCategoryService } from './shipment_category.service';

@Controller('shipment-categories')
export class ShipmentCategoryController {
  constructor(
    private readonly shipmentCategoryService: ShipmentCategoryService,
  ) {}

  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.shipmentCategoryService.create(dto);
  }

  @Get()
  findAll() {
    console.log('Fetching all shipment categories');
    return this.shipmentCategoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shipmentCategoryService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.shipmentCategoryService.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shipmentCategoryService.remove(+id);
  }
}
