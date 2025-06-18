import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuoteManager } from './entities/quote-manager.entity';
import { UserModule } from '../user/user.module';
import { QuoteManagerController } from './quote-manager.controller';
import { QuoteManagerService } from './quote-manager.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([QuoteManager]),
    UserModule,
    forwardRef(() => AuthModule),
  ],
  controllers: [QuoteManagerController],
  providers: [QuoteManagerService],
})
export class QuoteManagerModule {}
