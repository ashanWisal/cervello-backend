import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { ShipmentCategoryService } from '../services/shipment-category.service';
import { CreateCategoryDto } from '../dtos/create-category.dto';
import { UpdateCategoryDto } from '../dtos/update-category.dto';
import { ShipmentCategory } from '../entities/shipment-category.entity';

@Controller('shipment-categories')
export class ShipmentCategoryController {
  constructor(
    private readonly shipmentCategoryService: ShipmentCategoryService,
  ) {}

  @Post()
  create(@Body() dto: CreateCategoryDto): Promise<ShipmentCategory> {
    return this.shipmentCategoryService.create(dto);
  }

  @Get()
  findAll(): Promise<ShipmentCategory[]> {
    console.log('Fetching all shipment categories');
    return this.shipmentCategoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<ShipmentCategory> {
    return this.shipmentCategoryService.findOne(+id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<ShipmentCategory> {
    return this.shipmentCategoryService.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<ShipmentCategory> {
    return this.shipmentCategoryService.remove(+id);
  }
}
