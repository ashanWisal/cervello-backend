import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export class FindAllDispatcherFilterDto {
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
  @IsNumber()
  created_by?: number;
}
