import { NegotiationStateEnum } from '@app/modules/shipment/enums/negotiation-state.enum';
import { IsEnum, IsOptional } from 'class-validator';

export class QuoteAcceptReject {
  @IsOptional()
  @IsEnum(NegotiationStateEnum)
  negotiation_state: NegotiationStateEnum;
}
