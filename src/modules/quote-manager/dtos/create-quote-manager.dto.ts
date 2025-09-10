import { CreateUserDto } from '@app/modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateQuoteManagerDto {
  @Type(() => CreateUserDto)
  @IsOptional()
  @ApiProperty({
    description: 'A user associated with the quote-manager',
    type: [CreateUserDto],
    required: false,
  })
  user?: CreateUserDto;

  @IsOptional()
  @IsInt()
  @ApiProperty({
    description: 'ID of the user creating the quote manager',
    required: false,
  })
  user_id?: number;

  @IsOptional()
  @IsDateString()
  @ApiProperty({
    description: 'Date of joining',
    example: '2023-10-01',
    required: false,
  })
  date_of_joining?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Highest level of education',
    example: "Bachelor's Degree",
    required: false,
  })
  highest_education?: string;

  @IsNotEmpty()
  @IsInt()
  @ApiProperty({
    description: 'The ID of the user who created the dispatcher',
    example: 1,
  })
  created_by: number;

  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the user has refused or failed a drug test',
    example: false,
  })
  is_refused_or_failed_drug_test: boolean;
}
