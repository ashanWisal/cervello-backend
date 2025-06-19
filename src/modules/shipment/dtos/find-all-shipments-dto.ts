import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { NegotiationEnum } from '../enums/negotiation.enum';

export class FindAllShipmentsDto {
  @IsOptional()
  @IsNumber()
  region_id?: number;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;

  @IsOptional()
  @IsEnum(NegotiationEnum)
  is_negotiating?: NegotiationEnum;

  @IsOptional()
  @IsNumber()
  shipment_type_id?: number;

  @IsOptional()
  @IsNumber()
  is_quotation_accepted?: number;
}
