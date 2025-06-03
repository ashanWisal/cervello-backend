import { Module } from '@nestjs/common';
import { ShipmentController } from './controllers/shipment.controller';
import { ShipmentService } from './services/shipment.service';
import { ShipmentTypeController } from './controllers/shipment-type.controller';
import { ShipmentCategoryController } from './controllers/shipment-category.controller';
import { ShipmentTypeService } from './services/shipment-type.service';
import { ShipmentCategoryService } from './services/shipment-category.service';

@Module({
  providers: [ShipmentService, ShipmentTypeService, ShipmentCategoryService],
  controllers: [
    ShipmentController,
    ShipmentTypeController,
    ShipmentCategoryController,
  ],
})
export class ShipmentModule {}
