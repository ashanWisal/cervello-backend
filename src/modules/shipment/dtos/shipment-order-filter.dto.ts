import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { NegotiationEnum } from '../enums/negotiation-status.enum';

export class ShipmentOrderFilterDto {
  @ApiPropertyOptional({
    type: Number,
    description: 'Filter by shipment type ID',
  })
  @IsOptional()
  @IsNumber()
  shipment_type_id?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'Filter by dispatcher ID',
  })
  @IsOptional()
  // @IsNumber()
  dispatcher_id?: number | string;

  @ApiPropertyOptional({
    type: Number,
    description: 'Filter by customer ID',
  })
  @IsOptional()
  // @IsNumber()
  customer_id?: number | string;

  @ApiPropertyOptional({
    enum: NegotiationEnum,
    description: 'Filter by negotiation status',
  })
  @IsOptional()
  @IsEnum(NegotiationEnum)
  negotiating_status?: NegotiationEnum;

  @ApiPropertyOptional({
    type: Number,
    description: 'Filter by assignee ID',
  })
  @IsOptional()
  assignee_id?: string | number | null;

  @ApiPropertyOptional({
    type: Number,
    description: 'Filter by driver ID',
  })
  @IsOptional()
  driver_id?: string | number | null;

  @ApiPropertyOptional({
    type: Number,
    description: 'Filter by quotation manager ID',
  })
  @IsOptional()
  quotation_manager_id?: string | number | null;
}
