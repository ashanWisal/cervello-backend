import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuoteManager } from './entities/quote-manager.entity';
import { UserModule } from '../user/user.module';
import { QuoteManagerController } from './quote-manager.controller';
import { QuoteManagerService } from './quote-manager.service';

@Module({
  imports: [TypeOrmModule.forFeature([QuoteManager]), UserModule],
  controllers: [QuoteManagerController],
  providers: [QuoteManagerService],
})
export class QuoteManagerModule {}
