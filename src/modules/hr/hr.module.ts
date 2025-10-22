import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { DispatcherModule } from '../dispatcher/dispatcher.module';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { UserModule } from '../user/user.module';
import { EmployeeModule } from '../employee/employee.module';
import { JobModule } from '../job/job.module';
import { DriverModule } from '../driver/driver.module';
import { HrEntity } from './entities/hr.entity';
import { HrController } from './hr.controller';
import { HrService } from './hr.service';
import { Dispatcher } from '../dispatcher/entities/dispatcher.entity';
import { QuoteManager } from '../quote-manager/entities/quote-manager.entity';
import { MailerUtil } from '@app/shared/helpers/mailer.util';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([HrEntity, Dispatcher, QuoteManager]),
    QuoteManagerModule,
    DispatcherModule,
    AuthModule,
    UserModule,
    forwardRef(() => EmployeeModule),
    JobModule,
    DriverModule,
    NotificationModule,
  ],
  controllers: [HrController],
  providers: [HrService, MailerUtil],
  exports: [HrService],
})
export class HrModule {}
