import { CreateUserDto } from '@modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';

export class CreateOwnerOperatorDriverDto {
  @Type(() => CreateUserDto)
  @IsOptional()
  @ApiProperty({
    description: 'A user associated with the Driver',
    type: CreateUserDto,
    required: false,
  })
  user?: CreateUserDto;

  @IsOptional()
  @ApiProperty({
    description: 'ID of the user creating the driver',
    required: false,
  })
  user_id?: number;
}
