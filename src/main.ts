import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
// import * as passport from 'passport';
import { AppModule } from './app.module';
import { setupApp } from './config/app.config';
import { setupSwagger } from './config/swagger/swagger.config';
import passport from 'passport'; // ✅ fix eslint error

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
    bodyParser: false,
  });

  const configService = app.get(ConfigService);

  app.use(passport.initialize());
  // app.use(passport.session());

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
