import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ShipmentModule } from '../shipment/shipment.module';
import { UserModule } from '../user/user.module';
import { QuoteManager } from './entities/quote-manager.entity';
import { QuoteManagerController } from './quote-manager.controller';
import { QuoteManagerService } from './quote-manager.service';
import { DriverModule } from '../driver/driver.module';
import { TruckModule } from '../truck/truck.module';
import { MailerUtil } from '@app/shared/helpers/mailer.util';
import { NotificationModule } from '../notification/notification.module';
// import { ShipmentOrderService } from '../shipment/services/shipment-order.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([QuoteManager]),
    UserModule,
    forwardRef(() => ShipmentModule),
    AuthModule,
    DriverModule,
    TruckModule,
    NotificationModule,
  ],
  controllers: [QuoteManagerController],
  providers: [QuoteManagerService, MailerUtil],
  exports: [QuoteManagerService],
})
export class QuoteManagerModule {}
