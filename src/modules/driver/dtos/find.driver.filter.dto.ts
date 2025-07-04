import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { DriverTypeEnum } from '../Enums/driver-type.enum';

export class FindAllDriverFilterDto {
  @IsOptional()
  @IsNumber()
  region_id?: number;

  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;

  @IsOptional()
  @IsEnum(DriverTypeEnum)
  driver_type?: DriverTypeEnum;
}
