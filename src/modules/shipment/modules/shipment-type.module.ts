// src/category/category.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShipmentType } from '../entities/shipment-type.entity';
import { ShipmentTypeService } from '../services/shipment-type.service';
import { ShipmentTypeController } from '../controllers/shipment-type.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ShipmentType])],
  controllers: [ShipmentTypeController],
  providers: [ShipmentTypeService],
})
export class ShipmentTypeModule {}
