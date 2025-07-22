import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HrEntity } from './entities/hr.entity';
import { HrController } from './hr.controller';
import { HrService } from './hr.service';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { DispatcherModule } from '../dispatcher/dispatcher.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { JobModule } from '../job/job.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([HrEntity]),
    QuoteManagerModule,
    DispatcherModule,
    AuthModule,
    UserModule,
    JobModule,
  ],
  controllers: [HrController],
  providers: [HrService],
  exports: [HrService],
})
export class HrModule {}
