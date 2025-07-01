import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class GenerateInvoiceDto {
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @ApiProperty({ description: 'Extra shipment charges', example: '$20.00' })
  accessorial_charges: number;

  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({
    description: 'Unique identifier for Shipment order',
    example: false,
  })
  shipment_order_id: number;

  @IsOptional()
  @IsNotEmpty()
  @IsDateString()
  @ApiProperty({ description: 'Invoice created date', example: '2023-10-01' })
  invoice_date: string;
}
