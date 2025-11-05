import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsInt, Min } from 'class-validator';

export class PricingConfiguratorFilterDto {
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  @ApiProperty({
    description: 'Filter by region ID',
    required: false,
    example: 1,
  })
  region_id?: number;
}
