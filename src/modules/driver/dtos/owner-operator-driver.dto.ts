import { CreateUserDto } from '@modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional } from 'class-validator';
import { DriverTypeEnum } from '../Enums/driver-type.enum';

export class CreateOwnerOperatorDriverDto {
  @Type(() => CreateUserDto)
  @IsOptional()
  @ApiProperty({
    description: 'A user associated with the Driver',
    type: [CreateUserDto],
    required: false,
  })
  user?: CreateUserDto;

  @IsOptional()
  @IsInt()
  @ApiProperty({
    description: 'ID of the user creating the driver',
    required: false,
  })
  user_id?: number;

  @IsNotEmpty()
  @IsEnum(DriverTypeEnum)
  @ApiProperty({
    description: 'Type of driver',
    enum: DriverTypeEnum,
    required: true,
  })
  driver_type: DriverTypeEnum;
}
