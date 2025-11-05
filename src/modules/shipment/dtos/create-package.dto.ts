import { ApiProperty } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePackageDto {
  @IsString()
  @ApiProperty({ description: 'The type of package' })
  package_type: string;

  @IsString()
  @ApiProperty({ description: 'The commodity type of the package' })
  commodity: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The description of the package',
    required: false,
  })
  description?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Temperature control requirements',
    required: false,
  })
  temperature_control_requirements?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Special handling instructions',
    required: false,
  })
  special_handling_instructions?: string;

  @IsNumber()
  @Type(() => Number)
  @Transform(({ value }) =>
    typeof value === 'string' ? parseFloat(value) : value,
  )
  @ApiProperty({ description: 'The weight of the package in grams' })
  weight: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The unit for the weight measurement',
    required: false,
  })
  weight_unit?: string;

  @IsNumber()
  @Type(() => Number)
  @Transform(({ value }) =>
    typeof value === 'string' ? parseFloat(value) : value,
  )
  @ApiProperty({ description: 'The width of the package in centimeters' })
  length: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The unit for the length measurement',
    required: false,
  })
  length_unit?: string;

  @IsNumber()
  @Type(() => Number)
  @Transform(({ value }) =>
    typeof value === 'string' ? parseFloat(value) : value,
  )
  @ApiProperty({ description: 'The width of the package' })
  width: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The unit for the width measurement',
    required: false,
  })
  width_unit?: string;
  @IsNumber()
  @Type(() => Number)
  @Transform(({ value }) =>
    typeof value === 'string' ? parseFloat(value) : value,
  )
  @ApiProperty({ description: 'The height of the package in centimeters' })
  height: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The unit for the height measurement',
    required: false,
  })
  height_unit?: string;

  @IsNumber()
  @Type(() => Number)
  @Transform(({ value }) =>
    typeof value === 'string' ? parseFloat(value) : value,
  )
  @ApiProperty({ description: 'The depth of the package in centimeters' })
  volume: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Transform(({ value }) =>
    typeof value === 'string' ? parseFloat(value) : value,
  )
  @ApiProperty({
    description: 'The estimated price for the package',
    required: false,
  })
  estimated_price?: number;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the package is a dangerous good' })
  is_dangerous_good: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The UN code for the package, if applicable',
    required: false,
  })
  un_code?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The label number for the package, if applicable',
    required: false,
  })
  label_no?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The shipping name for the package, if applicable',
    required: false,
  })
  shipping_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The technical name for the package, if applicable',
    required: false,
  })
  technical_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The packing group for the package, if applicable',
    required: false,
  })
  spl_provision?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The tunnel code for the package, if applicable',
    required: false,
  })
  tunnel_code?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The transport category for the package, if applicable',
    required: false,
  })
  transport_category?: string;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the package is stackable' })
  is_stackable: boolean;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the package is environmentally hazardous',
  })
  is_environmentally_hazardous: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the package is waste' })
  is_waste: boolean;

  @IsBoolean()
  @ApiProperty({ description: 'Indicates if the package is limited quantity' })
  is_limited_quantity: boolean;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the package is empty and uncleaned',
  })
  is_empty_uncleaned_pkg: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The package group, if applicable',
    required: false,
  })
  pkg_group?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The NEM code for the package, if applicable',
    required: false,
  })
  nem?: string;
}
