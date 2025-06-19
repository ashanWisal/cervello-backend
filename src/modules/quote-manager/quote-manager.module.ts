import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ShipmentModule } from '../shipment/shipment.module';
import { UserModule } from '../user/user.module';
import { QuoteManager } from './entities/quote-manager.entity';
import { QuoteManagerController } from './quote-manager.controller';
import { QuoteManagerService } from './quote-manager.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([QuoteManager]),
    UserModule,
    ShipmentModule,
    AuthModule,
  ],
  controllers: [QuoteManagerController],
  providers: [QuoteManagerService],
  exports: [QuoteManagerService],
})
export class QuoteManagerModule {}
