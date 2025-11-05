import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class CreatePricingConfiguratorDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'Region ID for the pricing configuration',
    required: false,
    example: 1,
  })
  region_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'User ID who created the pricing configuration',
    required: false,
  })
  created_by?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'User ID who last updated the pricing configuration',
    required: false,
  })
  updated_by?: number;

  // Base Values
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Base rate for pricing calculation',
    example: 1491.71,
  })
  baseRate: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Base volume in cubic inches',
    example: 12000,
  })
  baseVolume: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Base weight in pounds',
    example: 500,
  })
  baseWeight: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Base distance',
    example: 1000,
  })
  baseDistance: number;

  // Rate Modifiers
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Small item rate per cubic inch',
    example: 0.036,
  })
  smallItemRate: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Large item rate per cubic inch',
    example: 0.022,
  })
  largeItemRate: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Large size threshold in cubic inches',
    example: 150000,
  })
  largeSizeThreshold: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Weight rate per pound',
    example: 0.5,
  })
  weightRate: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @ApiProperty({
    description: 'Distance rate per unit',
    example: 0.75,
  })
  distanceRate: number;

  // Adjustments
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(100)
  @ApiProperty({
    description: 'VAT percentage (0-100)',
    example: 0,
  })
  vat: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Max(100)
  @ApiProperty({
    description: 'Volume discount percentage (0-100)',
    example: 0,
  })
  volumeDiscount: number;
}
