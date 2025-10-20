import { forwardRef, Module } from '@nestjs/common';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { UserModule } from '../user/user.module';
import { Role } from '../role/entities/role.entity';
import { AuthModule } from '../auth/auth.module';
import { ShipmentModule } from '../shipment/shipment.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Customer, Role]),
    UserModule,
    ShipmentModule,
    NotificationModule,
    forwardRef(() => AuthModule),
  ],
  controllers: [CustomerController],
  providers: [CustomerService],
  exports: [CustomerService],
})
export class CustomerModule {}
