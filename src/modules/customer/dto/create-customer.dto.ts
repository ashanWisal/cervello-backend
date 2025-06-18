import { CreateUserDto } from '@app/modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsEmail,
  IsBoolean,
  IsOptional,
  IsNotEmpty,
  IsNumber,
} from 'class-validator';

export class CreateCustomerDto {
  @Type(() => CreateUserDto)
  @IsOptional()
  @ApiProperty({
    description: 'A user associated with the custoemer',
    type: [CreateUserDto],
    required: false,
  })
  user?: CreateUserDto;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ description: 'The unique identifier for the user' })
  user_id?: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'The unique identifier for the customer' })
  usdot: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'The unique identifier for the customer' })
  ein: string;

  @IsString()
  @ApiProperty({ description: 'The name of the company' })
  company_name: string;

  @IsString()
  @ApiProperty({ description: 'The name of the business' })
  business_name: string;

  @IsEmail()
  @ApiProperty({ description: 'The email address of the company' })
  company_email: string;

  @IsString()
  @ApiProperty({ description: 'The phone number of the company' })
  company_phone: string;

  @IsString()
  @ApiProperty({ description: 'The type of business' })
  business_type: string;

  @IsString()
  @ApiProperty({ description: 'The tax identification number' })
  tax_id: string;

  @IsString()
  @ApiProperty({ description: 'The type of entity' })
  entity_type: string;

  @IsString()
  @ApiProperty({ description: 'The website of the company' })
  website: string;

  @IsString()
  @ApiProperty({ description: 'The address of the customer' })
  location: string;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the billing address is the same as the location',
  })
  billing_same_as_location: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The billing address of the customer',
    required: false,
  })
  billing_location?: string;
}
