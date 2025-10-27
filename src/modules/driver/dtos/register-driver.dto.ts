import { CreateUserDto } from '@app/modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { DriverTypeEnum } from '../Enums/driver-type.enum';
import {
  IsEnum,
  IsOptional,
  IsNotEmpty,
  ValidateNested,
  IsObject,
  IsNumber,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class RegisterDriverDto {
  @ApiProperty({
    description: 'User information for driver registration',
    type: CreateUserDto,
    required: true,
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        return value;
      }
    }

    // Map residence_country_id to region_id if it exists
    if (value?.residence_country_id && !value?.region_id) {
      value.region_id = Number(value.residence_country_id);
    }

    // Remove residence_country_id as it's not part of CreateUserDto
    if (value?.residence_country_id) {
      delete value.residence_country_id;
    }

    return value;
  })
  @ValidateNested()
  @Type(() => CreateUserDto)
  @IsObject()
  @IsNotEmpty()
  user: CreateUserDto;

  @ApiProperty({
    description: 'Type of driver being registered',
    enum: DriverTypeEnum,
    required: true,
    example: 'w2',
  })
  @IsEnum(DriverTypeEnum)
  @IsNotEmpty()
  driver_type: DriverTypeEnum;

  @ApiProperty({
    description: 'Job ID if driver is registering for a specific job',
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  job_id?: number;

  @ApiProperty({
    description: 'Additional driver-specific data (optional)',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  })
  additional_data?: Record<string, any>;
}
