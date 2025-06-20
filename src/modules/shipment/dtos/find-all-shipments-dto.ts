import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { NegotiationEnum } from '../enums/negotiation-status.enum';

export class FindAllShipmentsDto {
  @IsOptional()
  @IsNumber()
  region_id?: number;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;

  @IsOptional()
  @IsEnum(NegotiationEnum)
  negotiating_status?: NegotiationEnum;

  @IsOptional()
  @IsNumber()
  shipment_type_id?: number;

  @IsOptional()
  @IsNumber()
  quotation_accepted_status?: number;
}
