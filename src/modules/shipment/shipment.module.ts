import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ShipmentCategoryController } from './controllers/shipment-category.controller';
import { ShipmentTypeController } from './controllers/shipment-type.controller';
import { ShipmentController } from './controllers/shipment.controller';

import { ShipmentCategoryService } from './services/shipment-category.service';
import { ShipmentTypeService } from './services/shipment-type.service';
import { ShipmentService } from './services/shipment.service';

import { CustomerModule } from '../customer/customer.module';
import { DocumentModule } from '../document/document.module';
import { DriverModule } from '../driver/driver.module';
import { Package } from './entities/package.entity';
import { ShipmentCategory } from './entities/shipment-category.entity';
import { ShipmentType } from './entities/shipment-type.entity';
import { Shipment } from './entities/shipment.entity';
import { PackageService } from './services/package.service';
import { ShipmentOrderService } from './services/shipment-order.service';
import { ShipmentOrder } from './entities/shipment-order.entity';
import { Invoice } from './entities/shipment-invoice.entity';
import { ShipmentInvoiceService } from './services/shipment-invoice.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ShipmentType,
      ShipmentCategory,
      Shipment,
      Package,
      ShipmentOrder,
      Invoice,
    ]),
    forwardRef(() => CustomerModule),
    DocumentModule,
    forwardRef(() => DriverModule),
  ],
  providers: [
    ShipmentService,
    ShipmentTypeService,
    ShipmentCategoryService,
    PackageService,
    ShipmentOrderService,
    ShipmentInvoiceService,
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
    ShipmentOrderService,
    ShipmentInvoiceService,
  ],
})
export class ShipmentModule {}
