import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class QuoteAmountDto {
  @IsNumber()
  @ApiProperty({
    description: 'The amount to be quoted for the shipment',
    example: 150.0,
  })
  quote_amount: number;
}
