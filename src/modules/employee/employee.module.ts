import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeService } from './employee.service';
import { EmployeeController } from './employee.controller';
import { UserModule } from '../user/user.module';
import { DispatcherModule } from '../dispatcher/dispatcher.module';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { HrModule } from '../hr/hr.module';
import { HrEntity } from '../hr/entities/hr.entity';
import { Dispatcher } from '../dispatcher/entities/dispatcher.entity';
import { QuoteManager } from '../quote-manager/entities/quote-manager.entity';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([HrEntity, Dispatcher, QuoteManager]),
    UserModule,
    DispatcherModule,
    QuoteManagerModule,
    forwardRef(() => HrModule),
    NotificationModule,
  ],
  controllers: [EmployeeController],
  providers: [EmployeeService],
  exports: [EmployeeService],
})
export class EmployeeModule {}
