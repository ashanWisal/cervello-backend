import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Admin } from './entities/admin.entity';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { HrModule } from '../hr/hr.module';
import { EmployeeModule } from '../employee/employee.module';
import { ShipmentModule } from '../shipment/shipment.module';
import { CustomerModule } from '../customer/customer.module';
import { JobModule } from '../job/job.module';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { DispatcherModule } from '../dispatcher/dispatcher.module';
import { Shipment } from '../shipment/entities/shipment.entity';
import { ShipmentOrder } from '../shipment/entities/shipment-order.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Driver } from '../driver/entities/driver.entity';
import { QuoteManager } from '../quote-manager/entities/quote-manager.entity';
import { Dispatcher } from '../dispatcher/entities/dispatcher.entity';
import { HrEntity } from '../hr/entities/hr.entity';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Admin,
      Shipment,
      ShipmentOrder,
      Customer,
      Driver,
      QuoteManager,
      Dispatcher,
      HrEntity,
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    HrModule,
    EmployeeModule,
    ShipmentModule,
    CustomerModule,
    JobModule,
    QuoteManagerModule,
    DispatcherModule,
    NotificationModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
