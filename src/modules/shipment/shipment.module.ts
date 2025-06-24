import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ShipmentCategoryController } from './controllers/shipment-category.controller';
import { ShipmentTypeController } from './controllers/shipment-type.controller';
import { ShipmentController } from './controllers/shipment.controller';

import { ShipmentCategoryService } from './services/shipment-category.service';
import { ShipmentTypeService } from './services/shipment-type.service';
import { ShipmentService } from './services/shipment.service';

import { CustomerModule } from '../customer/customer.module';
import { Package } from './entities/package.entity';
import { ShipmentCategory } from './entities/shipment-category.entity';
import { ShipmentType } from './entities/shipment-type.entity';
import { Shipment } from './entities/shipment.entity';
import { PackageService } from './services/package.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ShipmentType,
      ShipmentCategory,
      Shipment,
      Package,
    ]),
    forwardRef(() => CustomerModule),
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
