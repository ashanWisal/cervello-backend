import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The type of business', required: false })
  business_type?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The type of entity', required: false })
  entity_type?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'The name of the business', required: false })
  business_name?: string;
}
