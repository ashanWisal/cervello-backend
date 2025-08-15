import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './modules/auth/gaurds/auth.gaurd';
// import * as passport from 'passport';
import { VersioningType } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { setupApp } from './config/app.config';
import { Environment } from './config/environments.enum';
import { setupSwagger } from './config/swagger/swagger.config';
import { LoggingInterceptor } from './shared/interceptors/logging-interceptor.interceptor';
import { ValidationPipe } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // cors: true,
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

  app.setGlobalPrefix('api');

  if (configService.get<string>('ENABLE_VERSIONING') === 'true') {
    // Enable versioning globally
    app.enableVersioning({
      type: VersioningType.URI, // You can also use HEADER or MEDIA_TYPE
      defaultVersion: '1', // Set default version
    });
  }

  if (configService.get<string>('NODE_ENV') !== Environment.PRODUCTION) {
    const config = new DocumentBuilder()
      .setTitle('API Documentation')
      .setDescription('The API description')
      .setVersion('1.0')
      .addBearerAuth() // Optional: JWT Authentication
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);
  }

  // Global Validation Pipe Setup with optimized options
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Automatically transforms payloads to DTO instances
      whitelist: true, // Remove properties that are not in the DTO class
      forbidNonWhitelisted: true, // Throw an error if properties not defined in DTO are passed
      skipMissingProperties: false, // Don't ignore missing required properties
      exceptionFactory: (validationErrors: any[] = []) => {
        // Custom exception factory for better error messages
        const errorMessages = validationErrors.map((error) => {
          return {
            property: error.property,
            constraints: error.constraints,
          };
        });
        return new BadRequestException({
          statusCode: 400,
          message: 'Validation failed',
          errors: errorMessages,
        });
      },
      transformOptions: {
        enableImplicitConversion: true, // Allow automatic conversion of primitive types
      },
    }),
  );

  app.enableCors({
    origin: '*', // Allow all origins (you can replace '*' with a specific domain or an array of domains)
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Accept',
    credentials: true,
  });

  // app.use(bodyParser.json({ limit: bytes.parse('50mb') }));
  // app.use(
  //   bodyParser.urlencoded({
  //     limit: bytes.parse('50mb'),
  //     extended: true,
  //     parameterLimit: 50000,
  //   }),
  // );
  app.useGlobalInterceptors(new LoggingInterceptor());

  app.useWebSocketAdapter(new IoAdapter(app));

  await app.listen(configService.get<string>('PORT'));
  console.log(
    `[Nest] Application is running on: http://localhost:${configService.get<number>('PORT')}`,
  );
}
bootstrap();
