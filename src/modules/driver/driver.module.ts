import { Module } from '@nestjs/common';
import { DriverService } from './driver.service';
import { DriverController } from './driver.controller';
import { Driver } from './entities/driver.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { ShipmentModule } from '../shipment/shipment.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Driver]),
    UserModule,
    AuthModule,
    ShipmentModule,
  ],
  providers: [DriverService],
  controllers: [DriverController],
  exports: [DriverService],
})
export class DriverModule {}
