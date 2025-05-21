import {
  BadRequestException,
  NestApplicationOptions,
  ValidationError,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// import * as bodyParser from 'body-parser';
// import * as bytes from 'bytes';
import { AppModule } from './app.module';
import { Environment } from './config/environments.enum'; // Adjust path if necessary
import { LoggingInterceptor } from './shared/interceptors/logging-interceptor/logging-interceptor.interceptor';

async function bootstrap() {
  const appOptions: NestApplicationOptions = {
    cors: true, // Enable CORS
    bodyParser: false, // Disable built-in body parser
  };

  const app = await NestFactory.create(AppModule, appOptions);

  const configService = app.get(ConfigService);

  // Fetch NODE_ENV from .env and ensure it matches the enum
  const nodeEnv = configService.get<string>('NODE_ENV');
  if (!Object.values(Environment).includes(nodeEnv as Environment)) {
    throw new Error(`Invalid NODE_ENV value: ${nodeEnv}`);
  }

  app.setGlobalPrefix('api');

  if (configService.get<string>('ENABLE_VERSIONING') === 'true') {
    // Enable versioning globally
    app.enableVersioning({
      type: VersioningType.URI, // You can also use HEADER or MEDIA_TYPE
      defaultVersion: '1', // Set default version
    });
  }

  if (nodeEnv !== Environment.PRODUCTION) {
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
  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     transform: true, // Automatically transforms payloads to DTO instances
  //     whitelist: true, // Remove properties that are not in the DTO class
  //     forbidNonWhitelisted: true, // Throw an error if properties not defined in DTO are passed
  //     skipMissingProperties: false, // Don't ignore missing required properties
  //     exceptionFactory: (validationErrors: ValidationError[] = []) => {
  //       // Custom exception factory for better error messages
  //       const errorMessages = validationErrors.map((error) => {
  //         return {
  //           property: error.property,
  //           constraints: error.constraints,
  //         };
  //       });
  //       return new BadRequestException({
  //         statusCode: 400,
  //         message: 'Validation failed',
  //         errors: errorMessages,
  //       });
  //     },
  //     transformOptions: {
  //       enableImplicitConversion: true, // Allow automatic conversion of primitive types
  //     },
  //   }),
  // );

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

  await app.listen(configService.get<string>('PORT') ?? 4040);
  console.log(
    `Application is running on: ${await app.getUrl()} in ${nodeEnv} mode`,
  );
}
bootstrap();
