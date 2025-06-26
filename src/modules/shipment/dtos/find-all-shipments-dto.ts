import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { NegotiationStateEnum } from '../enums/negotiation-state.enum';
import { NegotiationEnum } from '../enums/negotiation-status.enum';
import { Transform } from 'class-transformer';

export class FindAllShipmentsDto {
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
  @IsEnum(NegotiationEnum)
  negotiating_status?: NegotiationEnum;

  @IsOptional()
  @IsNumber()
  shipment_type_id?: number;

  @IsOptional()
  @IsEnum(NegotiationStateEnum, { each: true })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value])) // 👈 force to array
  negotiation_state?: NegotiationStateEnum[];
}
