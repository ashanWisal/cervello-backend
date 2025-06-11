import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePackageDto {
  @IsString()
  package_type: string;

  @IsString()
  commodity: string;

  @IsNumber()
  weight: number;

  @IsNumber()
  length: number;

  @IsNumber()
  height: number;

  @IsNumber()
  volume: number;

  @IsBoolean()
  is_dangerous_good: boolean;

  @IsOptional()
  @IsString()
  un_code?: string;

  @IsOptional()
  @IsString()
  label_no?: string;

  @IsOptional()
  @IsString()
  shipping_name?: string;

  @IsOptional()
  @IsString()
  technical_name?: string;

  @IsOptional()
  @IsString()
  spl_provision?: string;

  @IsOptional()
  @IsString()
  tunnel_code?: string;

  @IsOptional()
  @IsString()
  transport_category?: string;

  @IsBoolean()
  is_stackable: boolean;

  @IsBoolean()
  is_environmentally_hazardous: boolean;

  @IsBoolean()
  is_waste: boolean;

  @IsBoolean()
  is_limited_quantity: boolean;

  @IsBoolean()
  is_empty_uncleaned_pkg: boolean;

  @IsOptional()
  @IsString()
  pkg_group?: string;

  @IsOptional()
  @IsString()
  nem?: string;
}
