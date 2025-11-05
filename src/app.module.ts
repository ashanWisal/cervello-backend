import { AuthModule } from '@modules/auth/auth.module';
import { CustomerModule } from '@modules/customer/customer.module';
import { DocumentModule } from '@modules/document/document.module';
import { RoleModule } from '@modules/role/role.module';
import { UserModule } from '@modules/user/user.module';
import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DriverModule } from './modules/driver/driver.module';
import { JobModule } from './modules/job/job.module';
import { OtpModule } from './modules/otp/otp.module';
import { ShipmentModule } from './modules/shipment/shipment.module';
import { QuoteManagerModule } from './modules/quote-manager/quote-manager.module';
import { DispatcherModule } from './modules/dispatcher/dispatcher.module';
import { HrModule } from './modules/hr/hr.module';
import { TruckModule } from './modules/truck/truck.module';
import { AdminModule } from './modules/admin/admin.module';
import { ChatModule } from './modules/chat/chat.module';
import { EmployeeModule } from './modules/employee/employee.module';
import { NotificationModule } from './modules/notification/notification.module';
import { PricingConfiguratorModule } from './modules/pricing-configurator/pricing-configurator.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
    }),
    AuthModule,
    UserModule,
    CustomerModule,
    RoleModule,
    DocumentModule,
    DriverModule,
    JobModule,
    ShipmentModule,
    OtpModule,
    QuoteManagerModule,
    DispatcherModule,
    HrModule,
    TruckModule,
    AdminModule,
    ChatModule,
    EmployeeModule,
    NotificationModule,
    PricingConfiguratorModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {}

  // configure(consumer: MiddlewareConsumer) {
  //   consumer
  //     .apply(AuthMiddleware)
  //     .exclude(
  //       { path: 'auth', method: RequestMethod.POST },
  //       { path: 'auth', method: RequestMethod.GET },
  //       'auth/login',
  //       'auth/signup',
  //     )
  //     .forRoutes('*');
  // }
}
