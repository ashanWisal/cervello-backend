import { AuthModule } from '@modules/auth/auth.module';
import { CustomerModule } from '@modules/customer/customer.module';
import { DocumentModule } from '@modules/document/document.module';
import { RoleModule } from '@modules/role/role.module';
import { UserModule } from '@modules/user/user.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DriverModule } from './modules/driver/driver.module';
import { JobModule } from './modules/job/job.module';
import { ShipmentModule } from './modules/shipment/modules/shipment.module';
import { Module, OnModuleInit } from '@nestjs/common';
import { ShipmentCategoryModule } from './modules/shipment/modules/shipment-category.module';
import { ShipmentTypeModule } from './modules/shipment/modules/shipment-type.module';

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
      synchronize: true,
    }),
    AuthModule,
    UserModule,
    CustomerModule,
    RoleModule,
    DocumentModule,
    DriverModule,
    JobModule,
    ShipmentModule,
    ShipmentCategoryModule,
    ShipmentTypeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {}

  // configure(consumer: MiddlewareConsumer) {
  // consumer
  //   .apply(AuthMiddleware)
  //   .exclude(
  //     { path: 'auth', method: RequestMethod.POST },
  //     { path: 'auth', method: RequestMethod.GET },
  //     'auth/login',
  //     'auth/signup',
  //   )
  //   .forRoutes('*');
  // }
}
