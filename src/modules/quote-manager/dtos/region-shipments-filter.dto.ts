import { UserRoleEnum } from '@modules/user/enums/user-roles.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export class RegionFilterShipmentDto {
  @IsOptional()
  @IsNumber()
  region_id?: number;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;

  @IsOptional()
  @IsNumber()
  shipment_type_id?: number;

  @IsOptional()
  @IsNumber()
  created_by?: number;
}
