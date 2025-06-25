import { NegotiationStateEnum } from '@app/modules/shipment/enums/negotiation-state.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export class QuoteAcceptReject {
  @IsOptional()
  @IsNumber()
  quote_amount: number;

  @IsOptional()
  @IsEnum(NegotiationStateEnum)
  negotiation_state: NegotiationStateEnum;

  @IsOptional()
  @IsNumber()
  quote_manager_id: number;
}
