// src/category/category.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShipmentType } from './entities/shipment_type.entity';
import { ShipmentTypeController } from './shipment_type.controller';
import { ShipmentTypeService } from './shipment_type.service';

@Module({
  imports: [TypeOrmModule.forFeature([ShipmentType])],
  controllers: [ShipmentTypeController],
  providers: [ShipmentTypeService],
})
export class ShipmentTypeModule {}
