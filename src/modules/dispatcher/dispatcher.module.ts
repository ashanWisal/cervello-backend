import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { DispatcherController } from './dispatcher.controller';
import { DispatcherService } from './dispatcher.service';
import { Dispatcher } from './entities/dispatcher.entity';
import { ShipmentModule } from '../shipment/shipment.module';
import { DriverModule } from '../driver/driver.module';
import { TruckModule } from '../truck/truck.module';
import { MailerUtil } from '@app/shared/helpers/mailer.util';

@Module({
  imports: [
    TypeOrmModule.forFeature([Dispatcher]),
    UserModule,
    AuthModule,
    forwardRef(() => ShipmentModule),
    DriverModule,
    TruckModule,
  ],
  controllers: [DispatcherController],
  providers: [DispatcherService, MailerUtil],
  exports: [DispatcherService],
})
export class DispatcherModule {}
