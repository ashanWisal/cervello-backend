import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { DispatcherModule } from '../dispatcher/dispatcher.module';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { UserModule } from '../user/user.module';
import { HrEntity } from './entities/hr.entity';
import { HrController } from './hr.controller';
import { HrService } from './hr.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([HrEntity]),
    QuoteManagerModule,
    DispatcherModule,
    AuthModule,
    UserModule,
  ],
  controllers: [HrController],
  providers: [HrService],
  exports: [HrService],
})
export class HrModule {}
