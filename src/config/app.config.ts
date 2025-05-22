import { ErrorInterceptor } from '@app/shared/interceptors/error.interceptor';
// import * as bodyParser from 'body-parser';
// import * as bytes from 'bytes';
import { SuccessInterceptor } from '@app/shared/interceptors/success..interceptor';
// import { ErrorInterceptor } from '@app/shared/interceptors/error.interceptor';
import { LoggingInterceptor } from '@app/shared/interceptors/logging-interceptor.interceptor';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// import * as bodyParser from 'body-parser';
// import * as bytes from 'bytes';
import helmet from 'helmet';
import { setupValidation } from './validation.config';
import bodyParser from 'body-parser'; // ✅ fix eslint error
import bytes from 'bytes'; // ✅ if using bytes, same rule applies
import { SuccessInterceptor } from '@app/shared/interceptors/success..interceptor';

export async function setupApp(
  app: INestApplication,
  configService: ConfigService,
) {
  app.setGlobalPrefix('api');

  /* The line `app.use(helmet());` is setting up Helmet middleware in the NestJS application. Helmet is
  a collection of middleware functions that help secure Express/Connect apps by setting various HTTP
  headers. These headers can help protect the application from certain types of attacks, such as
  Cross-Site Scripting (XSS), Clickjacking, and other security vulnerabilities. */
  app.use(helmet());

  /* `setupValidation(app);` is a function call that sets up global validation settings for the
  NestJS application. It ensures that all incoming requests are validated against the defined
  validation rules before they are processed by the route handlers. This helps maintain data
  integrity and consistency across the application. */
  setupValidation(app);

  /* The `app.enableCors()` function in the provided code snippet is setting up Cross-Origin Resource
Sharing (CORS) configuration for the NestJS application. Here's a breakdown of what each
configuration option does: */
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN') || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type,Accept,Authorization',
    credentials: true,
  });

  /* This line of code is setting up middleware in the NestJS application to parse incoming request
  bodies as JSON. The `bodyParser.json()` function is used to parse JSON-encoded request bodies, and
  the `{ limit: bytes.parse('50mb') }` option is setting a limit on the size of the request body that
  can be parsed. In this case, the limit is set to 50 megabytes using the `bytes.parse()` function to
  convert the size from a human-readable format to bytes. This helps prevent the application from
  being overwhelmed by excessively large request bodies. */
  app.use(bodyParser.json({ limit: bytes.parse('50mb') }));

  /* This piece of code is setting up middleware in the NestJS application to parse incoming request
  bodies that are URL-encoded. */
  app.use(
    bodyParser.urlencoded({
      // limit: bytes.parse('50mb'),
      extended: true,
      // parameterLimit: 50000,
      limit: bytes.parse('50mb'),
      extended: true,
      // parameterLimit: 50000,
    }),
  );

  /* `app.useGlobalInterceptors(new LoggingInterceptor());` is setting up a global interceptor in the
  NestJS application. Interceptors in NestJS are classes that can process requests before they reach
  the route handlers and responses before they are sent back to the client. */
  app.useGlobalInterceptors(new LoggingInterceptor());

  // A Global interceptor which will handle and transform all the success responses
  app.useGlobalInterceptors(new SuccessInterceptor());

  /* `app.useGlobalInterceptors(new ErrorInterceptor());` is setting up a global interceptor in the
  NestJS application. Interceptors in NestJS are classes that can process requests before they reach
  the route handlers and responses before they are sent back to the client. In this specific case,
  the `ErrorInterceptor` class is being used to intercept and handle errors that occur during the
  request-response cycle in the application. This interceptor can be used to log errors, modify
  error responses, or perform any other error-handling logic that is needed globally across the
  application. */
  app.useGlobalInterceptors(new ErrorInterceptor());
  // app.useGlobalInterceptors(new ErrorInterceptor());
}
