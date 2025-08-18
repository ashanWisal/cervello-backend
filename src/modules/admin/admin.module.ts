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
import { Shipment } from '../shipment/entities/shipment.entity';
import { ShipmentOrder } from '../shipment/entities/shipment-order.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Driver } from '../driver/entities/driver.entity';
import { QuoteManager } from '../quote-manager/entities/quote-manager.entity';
import { Dispatcher } from '../dispatcher/entities/dispatcher.entity';
import { HrEntity } from '../hr/entities/hr.entity';
import { User } from '../user/entities/user.entity';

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
      User,
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    HrModule,
    EmployeeModule,
    ShipmentModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
