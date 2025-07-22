import { CreatePackageDto } from '@app/modules/shipment/dtos/create-package.dto';
import { AssigneeStatusEnum } from '@app/modules/shipment/enums/assginee-status.enum';
import { NegotiationStateEnum } from '@app/modules/shipment/enums/negotiation-state.enum';
import { NegotiationEnum } from '@app/modules/shipment/enums/negotiation-status.enum';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { DriverTypeEnum } from '../Enums/driver-type.enum';

export class OrderAssignedFilters {
  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({ description: 'The unique identifier for the user' })
  pickup_country_id: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The unique identifier for the drop-off country',
    required: false,
  })
  drop_off_country_id?: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The total width of the shipment.',
    required: false,
  })
  width?: number;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'The description of the shipment',
    required: false,
  })
  pickup_location?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'The drop-off location for the shipment',
    required: false,
  })
  drop_off_location?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'The name of the pickup company',
    required: false,
  })
  pickup_company_name?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'The name of the drop off company',
    required: false,
  })
  drop_off_company_name?: string;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The unique identifier for the pickup address',
    required: false,
  })
  total_pieces?: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The total weight of the shipment in grams',
    required: false,
  })
  total_weight?: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The total volume of the shipment in cubic meters',
    required: false,
  })
  total_volume?: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The total length of the shipment in centimeters',
    required: false,
  })
  loading_meters?: number;

  @IsOptional()
  @ApiPropertyOptional({
    description: 'The date and time of pickup',
    required: false,
  })
  pickup_date?: Date;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The amount of the quotation',
    required: false,
  })
  quote_amount?: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The accessorial charges for the shipment',
    required: false,
  })
  accessorial_charges?: number;

  @IsOptional()
  @IsEnum(NegotiationStateEnum)
  @ApiPropertyOptional({
    description: 'Indicates if the quotation is accepted',
    required: false,
  })
  negotiation_state?: NegotiationStateEnum;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The unique identifier for the Quote Manager',
    required: false,
  })
  quotation_manager_id: number;

  @IsOptional()
  @ApiPropertyOptional({
    description: 'The date and time of the quotation acceptance',
    required: false,
  })
  @IsEnum(NegotiationEnum)
  negotiating_status?: NegotiationEnum;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The unique identifier for the shipment type',
  })
  shipment_type_id: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The unique identifier for the shipment category',
    required: false,
  })
  shipment_category_id?: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The unique identifier for the customer',
  })
  customer_id: number;

  @IsOptional()
  @IsNumber()
  @ApiPropertyOptional({
    description: 'The unique identifier for the shipment order',
    required: false,
  })
  shipment_order_id?: number;

  @ValidateNested({ each: true })
  @Type(() => CreatePackageDto)
  @IsOptional()
  @ApiPropertyOptional({
    description: 'An array of packages associated with the shipment',
    type: [CreatePackageDto],
    required: false,
  })
  packages?: CreatePackageDto[];

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsNumber()
  shipment_id?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsNumber()
  dispatcher_id?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsNumber()
  driver_id?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsNumber()
  assignee_id?: number;

  @ApiPropertyOptional({ enum: AssigneeStatusEnum })
  @IsOptional()
  @IsEnum(AssigneeStatusEnum)
  assignee_status?: AssigneeStatusEnum;

  @ApiPropertyOptional({ enum: DriverTypeEnum })
  @IsOptional()
  @IsEnum(DriverTypeEnum)
  assigned_driver_type?: DriverTypeEnum;

  @ApiPropertyOptional({ enum: DeliveryStatusEnum })
  @IsOptional()
  @IsEnum(DeliveryStatusEnum)
  delivery_status?: DeliveryStatusEnum;

  @ApiPropertyOptional({ enum: DeliveryStatusEnum })
  @IsOptional()
  @IsEnum(DeliveryStatusEnum)
  order_status?: DeliveryStatusEnum;

  @ApiPropertyOptional({ type: Date })
  @IsOptional()
  @IsDateString()
  dispatched_date?: string;

  @ApiPropertyOptional({ type: Date })
  @IsOptional()
  @IsDateString()
  estimated_delivery_date?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  mode_of_transport?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  issues?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  receipt?: string;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsNumber()
  truck_id?: number;
}
