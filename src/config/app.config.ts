import { ErrorInterceptor } from '@app/shared/interceptors/error.interceptor';
import { SuccessInterceptor } from '@app/shared/interceptors/success..interceptor';
import { LoggingInterceptor } from '@app/shared/interceptors/logging-interceptor.interceptor';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { setupValidation } from './validation.config';
import bodyParser from 'body-parser';
import bytes from 'bytes';

export async function setupApp(
  app: INestApplication,
  configService: ConfigService,
) {
  app.setGlobalPrefix('api');

  app.use(helmet());
  setupValidation(app);

  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN') || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type,Accept,Authorization',
    credentials: true,
  });

  app.use(bodyParser.json({ limit: bytes.parse('50mb') }));

  app.use(
    bodyParser.urlencoded({
      extended: true,
      limit: bytes.parse('50mb'),
    }),
  );

  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalInterceptors(new SuccessInterceptor());
  app.useGlobalInterceptors(new ErrorInterceptor());
}
