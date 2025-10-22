import { S3Client } from '@aws-sdk/client-s3';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DocumentController } from './controllers/document.controller';
import { DocumentService } from './services/document.service';
import { S3Service } from './services/s3.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentEntity } from './entities/document.entity';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([DocumentEntity])],
  providers: [
    {
      provide: S3Client,
      useFactory: (configService: ConfigService) => {
        return new S3Client({
          region: configService.get<string>('AWS_REGION'),
          credentials: {
            accessKeyId: configService.get<string>('AWS_ACCESS_KEY_ID')!,
            secretAccessKey: configService.get<string>(
              'AWS_SECRET_ACCESS_KEY',
            )!,
          },
        });
      },
      inject: [ConfigService],
    },
    DocumentService,
    S3Service,
  ],
  controllers: [DocumentController],
  exports: [DocumentService, S3Service],
})
export class DocumentModule {}
