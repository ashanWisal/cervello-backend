// import * as passport from 'passport';
// import * as session from 'express-session';
import {
  // MiddlewareConsumer,
  Module,
  NestModule,
  // RequestMethod,
} from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { JwtStrategy } from '@shared/strategies/jwt.strategy';
import { PassportModule } from '@nestjs/passport';
import { OtpModule } from '../otp/otp.module';
import { MailerUtil } from '@shared/helpers/mailer.util';

@Module({
  imports: [
    UserModule,
    OtpModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>(
            'JWT_ACCESS_TOKEN_EXPIRATION',
            '1d',
          ) as unknown as number, // This is a workaround to fix the type error
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, MailerUtil],
  exports: [AuthService],
})
export class AuthModule implements NestModule {
  configure() {
    // consumer: MiddlewareConsumer
    // consumer
    //   .apply(
    //     session({
    //       secret: 'your_secret',
    //       resave: false,
    //       saveUninitialized: false,
    //     }),
    //     passport.initialize(),
    //     passport.session(),
    //   )
    //   .forRoutes('*'); // or more specific routes
  }
}
