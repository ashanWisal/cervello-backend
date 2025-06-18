import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuoteManager } from './entities/quote-manager.entity';
import { UserModule } from '../user/user.module';
import { QuoteManagerController } from './quote-manager.controller';
import { QuoteManagerService } from './quote-manager.service';
import { AuthModule } from '../auth/auth.module';
import { ShipmentModule } from '../shipment/shipment.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([QuoteManager]),
    UserModule,
    ShipmentModule,
    AuthModule,
  ],
  controllers: [QuoteManagerController],
  providers: [QuoteManagerService],
})
export class QuoteManagerModule {}
