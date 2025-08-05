import { CreateUserDto } from '@app/modules/user/dto/create-user.dto';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateQEmployeeDto {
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

  @IsOptional()
  @IsEnum(UserRoleEnum)
  @ApiProperty({
    description: 'The date of birth of the employee',
    example: '1990-01-01',
  })
  role: UserRoleEnum;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'Highest level of education',
    example: "Bachelor's Degree",
  })
  highest_education: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: 'Indicates if the user has refused or failed a drug test',
    example: false,
  })
  is_refused_or_failed_drug_test: boolean = false;
}
