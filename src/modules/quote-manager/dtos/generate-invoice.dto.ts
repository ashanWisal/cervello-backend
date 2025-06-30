import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class GenerateInvoiceDto {
  @IsOptional()
  @ApiProperty({ description: 'Date of joining', example: '2023-10-01' })
  accessorial_charges: number;

  @IsOptional()
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({
    description: 'Indicates if the user has refused or failed a drug test',
    example: false,
  })
  shipment_order_id: number;

  @IsOptional()
  @IsNotEmpty()
  @IsDateString()
  @ApiProperty({ description: 'Date of joining', example: '2023-10-01' })
  invoice_date: string;
}
