import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Readable } from 'stream';
import { v4 as uuid } from 'uuid';

@Injectable()
export class S3Service {
  private readonly bucketName: string;
  private readonly signedUrlExpireSeconds: number;
  private readonly s3BaseUrl: string;

  constructor(
    private readonly s3Client: S3Client,
    private readonly configService: ConfigService,
  ) {
    this.bucketName = this.configService.get<string>('AWS_BUCKET_NAME')!;
    this.signedUrlExpireSeconds =
      this.configService.get<number>('AWS_SIGNED_URL_EXPIRES_IN') ?? 600;
    // Read S3 base URL from environment variable
    this.s3BaseUrl =
      this.configService.get<string>('AWS_S3_BASE_URL') ||
      'https://cervello-test.s3.us-west-1.amazonaws.com';
  }

  fixPath(path: string): string {
    if (path.startsWith('http') && path.includes(this.bucketName)) {
      const bucketIndex = path.indexOf(this.bucketName);
      return path.substring(bucketIndex + this.bucketName.length + 1);
    }
    return path;
  }

  async uploadFile(
    file: Express.Multer.File,
    folder = 'documents',
  ): Promise<string> {
    const fileExtension = file.originalname.split('.').pop();
    const key = `${folder}/${uuid()}.${fileExtension}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'private',
    });

    await this.s3Client.send(command);
    // Return the full URL instead of just the key
    return this.getFullUrl(key);
  }

  async uploadBase64File(
    base64File: string,
    mimeType: string,
    folder = 'documents',
  ): Promise<string> {
    const fileExtension = mimeType.split('/')[1];
    const key = `${folder}/${uuid()}.${fileExtension}`;

    const buffer = Buffer.from(base64File, 'base64');

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ACL: 'private',
      Body: buffer,
      ContentType: mimeType,
    });

    await this.s3Client.send(command);
    // Return the full URL instead of just the key
    return this.getFullUrl(key);
  }

  async getSignedUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: this.fixPath(key),
    });

    return await getSignedUrl(this.s3Client, command, {
      expiresIn: this.signedUrlExpireSeconds,
    });
  }

  async deleteObject(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: this.fixPath(key),
      });
      await this.s3Client.send(command);
    } catch (error) {
      console.error('Unable to delete file:', error);
      throw error;
    }
  }

  async getObject(key: string): Promise<Readable> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: this.fixPath(key),
    });

    const response = await this.s3Client.send(command);
    return response.Body as Readable;
  }

  getFullUrl(key: string): string {
    return `${this.s3BaseUrl}/${key}`;
  }
}
