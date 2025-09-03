import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  IsArray,
  IsString,
  IsObject,
  ValidateNested,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EmailRecipientDto } from './email-recipient.dto';

export class ShipmentEmailNotificationDto {
  @ApiProperty({
    description: 'Shipment ID',
    example: 456,
  })
  @IsNumber({}, { message: 'Shipment ID must be a number' })
  @IsNotEmpty({ message: 'Shipment ID is required' })
  shipmentId: number;

  @ApiProperty({
    description: 'Email recipients',
    type: [EmailRecipientDto],
    example: [
      {
        email: 'customer@example.com',
        name: 'John Customer',
        role: 'customer',
        userId: 123,
      },
    ],
  })
  @IsArray({ message: 'Recipients must be an array' })
  @ValidateNested({ each: true, message: 'Each recipient must be valid' })
  @Type(() => EmailRecipientDto)
  @IsNotEmpty({ message: 'At least one recipient is required' })
  recipients: EmailRecipientDto[];

  @ApiProperty({
    description: 'Email template name',
    example: 'quote-manager-acceptance',
  })
  @IsString({ message: 'Template name must be a string' })
  @IsNotEmpty({ message: 'Template name is required' })
  templateName: string;

  @ApiProperty({
    description: 'Email subject',
    example: 'Shipment Quote Accepted - Reference: SH001',
  })
  @IsString({ message: 'Subject must be a string' })
  @IsNotEmpty({ message: 'Email subject is required' })
  subject: string;

  @ApiProperty({
    description: 'Template context data',
    example: {
      referenceNumber: 'SH001',
      quoteAmount: 1500.0,
      pickupLocation: 'New York, NY',
    },
  })
  @IsObject({ message: 'Context must be an object' })
  @IsNotEmpty({ message: 'Template context is required' })
  context: Record<string, any>;
}
