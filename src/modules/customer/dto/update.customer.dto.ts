import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The unique identifier for the customer',
    required: false,
  })
  usdot?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The unique identifier for the customer',
    required: false,
  })
  ein?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The name of the company', required: false })
  company_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The name of the business', required: false })
  business_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The phone number of the company',
    required: false,
  })
  company_phone?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The type of business', required: false })
  business_type?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The tax identification number',
    required: false,
  })
  tax_id?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The type of entity', required: false })
  entity_type?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The website of the company', required: false })
  website?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The address of the customer', required: false })
  location?: string;
}
