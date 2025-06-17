import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '../user/user.module';
import { Dispatcher } from './entities/dispatcher.entity';
import { DispatcherController } from './dispatcher.controller';
import { DispatcherService } from './dispatcher.service';

@Module({
  imports: [TypeOrmModule.forFeature([Dispatcher]), UserModule],
  controllers: [DispatcherController],
  providers: [DispatcherService],
})
export class DispatcherModule {}
