import { CreateUserDto } from '@modules/user/dto/create-user.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';

export class CreateAdminDto {
  @Type(() => CreateUserDto)
  @IsOptional()
  @ApiProperty({
    description: 'A user associated with the dispatcher',
    type: [CreateUserDto],
    required: false,
  })
  user?: CreateUserDto;

  @IsOptional()
  @IsInt()
  @ApiProperty({
    description: 'ID of the user creating the admin',
    required: false,
  })
  user_id?: number;

  @IsOptional()
  @ApiProperty({
    description: 'Admin Added By',
    required: false,
  })
  added_by?: number;

  @IsOptional()
  @ApiProperty({
    description: 'Admin is active or not',
    example: true,
    default: true,
  })
  is_active: boolean;

  @IsOptional()
  @ApiProperty({ description: 'User is super admin or not', example: true })
  is_super_admin: boolean;
}
