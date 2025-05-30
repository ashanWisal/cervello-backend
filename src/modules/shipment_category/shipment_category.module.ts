// src/category/category.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShipmentCategoryController } from './shipment_category.controller';
import { ShipmentCategoryService } from './shipment_category.service';
import { ShipmentCategory } from './entities/shipment_category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShipmentCategory])],
  controllers: [ShipmentCategoryController],
  providers: [ShipmentCategoryService],
})
export class ShipmentCategoryModule {}
