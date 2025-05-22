// src/customer/dto/create-customer.dto.ts

import { UserRoleEnum } from '@app/modules/user/Enums/user-roles.enum';
import {
  IsString,
  IsEmail,
  IsEnum,
  IsBoolean,
  IsOptional,
  IsNotEmpty,
  IsNumber,
  isEnum,
} from 'class-validator';

export class CreateCustomerDto {
  @IsNumber()
  user_id: number;

  @IsString()
  @IsNotEmpty()
  usdot: string;

  @IsString()
  @IsNotEmpty()
  ein: string;

  @IsString()
  company_name: string;

  @IsString()
  business_name: string;

  @IsEnum(UserRoleEnum)
  @IsNotEmpty()
  role: UserRoleEnum;

  @IsEmail()
  company_email: string;

  @IsString()
  companyPhone: string;

  @IsString()
  business_type: string;

  @IsString()
  tax_id: string;

  @IsString()
  entity_type: string;

  @IsString()
  website: string;

  @IsString()
  password: string;

  @IsString()
  location: string;

  @IsBoolean()
  billing_same_as_location: boolean;

  @IsOptional()
  @IsString()
  billing_location?: string;
}
