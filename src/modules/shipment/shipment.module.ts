import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

import { ShipmentCategoryController } from './controllers/shipment-category.controller';
import { ShipmentTypeController } from './controllers/shipment-type.controller';
import { ShipmentController } from './controllers/shipment.controller';

import { ShipmentCategoryService } from './services/shipment-category.service';
import { ShipmentTypeService } from './services/shipment-type.service';
import { ShipmentService } from './services/shipment.service';
import { ShipmentEmailService } from './services/shipment-email.service';

import { MailerUtil } from '@shared/helpers/mailer.util';
import { EmailTemplateHelper } from '@shared/helpers/email-template.helper';

import { CustomerModule } from '../customer/customer.module';
import { DocumentModule } from '../document/document.module';
import { DriverModule } from '../driver/driver.module';
import { UserModule } from '../user/user.module';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { DispatcherModule } from '../dispatcher/dispatcher.module';
import { NotificationModule } from '../notification/notification.module';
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
    ConfigModule,
    forwardRef(() => CustomerModule),
    DocumentModule,
    forwardRef(() => DriverModule),
    UserModule,
    forwardRef(() => QuoteManagerModule),
    DispatcherModule,
    forwardRef(() => NotificationModule),
  ],
  providers: [
    ShipmentService,
    ShipmentTypeService,
    ShipmentCategoryService,
    PackageService,
    ShipmentOrderService,
    ShipmentInvoiceService,
    ShipmentEmailService,
    MailerUtil,
    EmailTemplateHelper,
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
    ShipmentEmailService,
  ],
})
export class ShipmentModule {}
