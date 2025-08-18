import { Module, forwardRef } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { EmployeeController } from './employee.controller';
import { UserModule } from '../user/user.module';
import { DispatcherModule } from '../dispatcher/dispatcher.module';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { HrModule } from '../hr/hr.module';

@Module({
  imports: [
    UserModule,
    DispatcherModule,
    QuoteManagerModule,
    forwardRef(() => HrModule),
  ],
  controllers: [EmployeeController],
  providers: [EmployeeService],
  exports: [EmployeeService],
})
export class EmployeeModule {}
