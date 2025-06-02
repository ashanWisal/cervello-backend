// src/category/category.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShipmentCategoryService } from '../services/shipment-category.service';
import { ShipmentCategory } from '../entities/shipment-category.entity';
import { ShipmentCategoryController } from '../controllers/shipment-category.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ShipmentCategory])],
  controllers: [ShipmentCategoryController],
  providers: [ShipmentCategoryService],
})
export class ShipmentCategoryModule {}
