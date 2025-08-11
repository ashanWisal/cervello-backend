import { CreateUserDto } from '@app/modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateHrDto {
  @Type(() => CreateUserDto)
  @IsOptional()
  @ApiProperty({
    description: 'A user associated with the quote-manager',
    type: [CreateUserDto],
    required: false,
  })
  user?: CreateUserDto;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ description: 'The unique identifier for the user' })
  user_id: number;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    description: 'The unique identifier for the created by user',
    required: false,
  })
  created_by?: number;

  @IsNotEmpty()
  @IsDateString()
  @ApiProperty({ description: 'Date of joining', example: '2023-10-01' })
  date_of_joining: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'Highest level of education',
    example: "Bachelor's Degree",
  })
  highest_education: string;

  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the user has refused or failed a drug test',
    example: false,
  })
  is_refused_or_failed_drug_test: boolean = false;
}
