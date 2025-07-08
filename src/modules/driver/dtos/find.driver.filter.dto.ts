import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { DriverTypeEnum } from '../Enums/driver-type.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FindAllDriverFilterDto {
  @ApiPropertyOptional({ type: Number, description: 'Region ID' })
  @IsOptional()
  @IsNumber()
  region_id?: number;

  @ApiPropertyOptional({ type: Number, description: 'Driver ID' })
  @IsOptional()
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({ enum: UserRoleEnum, description: 'User Role' })
  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;

  @ApiPropertyOptional({ enum: DriverTypeEnum, description: 'Driver Type' })
  @IsOptional()
  @IsEnum(DriverTypeEnum)
  driver_type?: DriverTypeEnum;
}
