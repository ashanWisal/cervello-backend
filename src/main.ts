import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupApp } from './config/app.config';
import { setupSwagger } from './config/swagger/swagger.config';
import { JwtAuthGuard } from './modules/auth/gaurds/auth.gaurd';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
    bodyParser: false,
  });

  const configService = app.get(ConfigService);

  // app.use(passport.initialize());
  // app.use(
  //   session({
  //     secret: configService.get<string>('JWT_SECRET_KEY'),
  //     resave: true,
  //     saveUninitialized: true,
  //   }),
  // );
  // app.use(passport.session());
  // Apply JWT guard globally
  const reflector = app.get(Reflector);
  app.useGlobalGuards(new JwtAuthGuard(reflector));

  await setupApp(app, configService);

  if (configService.get<string>('NODE_ENV') !== 'production') {
    setupSwagger(app);
  }

  await app.listen(configService.get<number>('PORT') ?? 4040);
  console.log(
    `[Nest] Application is running on: http://localhost:${configService.get<number>('PORT') ?? 4040}`,
  );
}
bootstrap();
