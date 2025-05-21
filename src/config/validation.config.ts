import {
  INestApplication,
  ValidationError,
  ValidationPipe,
  BadRequestException,
} from '@nestjs/common';

/**
 * The `setupValidation` function configures global validation settings for an INestApplication
 * instance in a TypeScript application.
 * @param {INestApplication} app - The `app` parameter in the `setupValidation` function is of type
 * `INestApplication`, which represents the Nest application instance. This parameter is used to set up
 * global validation pipes for request validation within the application.
 */
export function setupValidation(app: INestApplication) {
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      skipMissingProperties: false,
      exceptionFactory: (errors: ValidationError[]) => {
        const formattedErrors = errors.map((error) => ({
          property: error.property,
          constraints: error.constraints,
          children: error.children,
        }));
        return new BadRequestException({
          statusCode: 400,
          message: 'Validation failed',
          errors: formattedErrors,
        });
      },
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
}
