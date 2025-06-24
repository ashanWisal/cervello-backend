import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ShipmentController } from './controllers/shipment.controller';
import { ShipmentTypeController } from './controllers/shipment-type.controller';
import { ShipmentCategoryController } from './controllers/shipment-category.controller';

import { ShipmentService } from './services/shipment.service';
import { ShipmentTypeService } from './services/shipment-type.service';
import { ShipmentCategoryService } from './services/shipment-category.service';

import { ShipmentType } from './entities/shipment-type.entity';
import { ShipmentCategory } from './entities/shipment-category.entity';
import { Shipment } from './entities/shipment.entity';
import { PackageService } from './services/package.service';
import { Package } from './entities/package.entity';
import { CustomerModule } from '../customer/customer.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ShipmentType,
      ShipmentCategory,
      Shipment,
      Package,
    ]),
    CustomerModule,
  ],
  providers: [
    ShipmentService,
    ShipmentTypeService,
    ShipmentCategoryService,
    PackageService,
  ],
  controllers: [
    ShipmentController,
    ShipmentTypeController,
    ShipmentCategoryController,
  ],
  exports: [
    ShipmentService,
    ShipmentTypeService,
    ShipmentCategoryService,
    PackageService,
  ],
})
export class ShipmentModule {}
