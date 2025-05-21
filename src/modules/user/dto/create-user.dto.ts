// src/user/dto/create-user.dto.ts

import { Transform } from 'class-transformer';
import {
    IsDate,
    IsDateString,
    IsEmail,
    IsNumber,
    IsString,
} from 'class-validator';

export class CreateUserDto {
 @IsNumber()
 @Transform(({ value }) => Number(value))
 role_id: number;

 @IsNumber()
 region_id: number;

 @IsEmail()
 email: string;

 @IsString()
 password: string

 @IsString()
 phone: string;

 @IsString()
 full_name: string;

 @IsDateString()
 date_of_birth: string;

 @IsString()
 gender: string;

 @IsString()
 ssn: string;

 @IsString()
 country: string;

 @IsString()
 city: string;

}
