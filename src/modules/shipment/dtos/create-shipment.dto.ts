import { ApiProperty } from '@nestjs/swagger';
import { Type, Transform, plainToInstance } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { NegotiationStateEnum } from '../enums/negotiation-state.enum';
import { NegotiationEnum } from '../enums/negotiation-status.enum';
import { CreatePackageDto } from './create-package.dto';

export class CreateShipmentDto {
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'The unique identifier for the user' })
  pickup_country_id: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The unique identifier for the drop-off country',
    required: false,
  })
  drop_off_country_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The total width of the shipment.',
    required: false,
  })
  width?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The description of the shipment',
    required: false,
  })
  pickup_location?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The drop-off location for the shipment',
    required: false,
  })
  drop_off_location?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The name of the pickup company',
    required: false,
  })
  pickup_company_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The name of the pickup port',
    required: false,
  })
  pickup_port?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The name of the drop off port',
    required: false,
  })
  drop_off_port?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The name of the shipper',
    required: false,
  })
  shipper_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The phone of the shipper',
    required: false,
  })
  shipper_phone?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The email of the shipper',
    required: false,
  })
  shipper_email?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The name of the shipper',
    required: false,
  })
  receiver_name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The phone of the receiver',
    required: false,
  })
  receiver_phone?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The email of the receiver',
    required: false,
  })
  receiver_email?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The mode of transit',
    required: false,
  })
  mode_of_transit?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The shipping container type',
    required: false,
  })
  shipping_container_type?: string;

  @IsOptional()
  @ApiProperty({
    description: 'Delivery date of shipment',
    required: false,
  })
  delivery_date?: Date;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'The name of the drop off company',
    required: false,
  })
  drop_off_company_name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The unique identifier for the pickup address',
    required: false,
  })
  total_pieces?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The total weight of the shipment in grams',
    required: false,
  })
  total_weight?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The total volume of the shipment in cubic meters',
    required: false,
  })
  total_volume?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The total length of the shipment in centimeters',
    required: false,
  })
  loading_meters?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The total estimated price for all packages in the shipment',
    required: false,
  })
  total_estimated_price?: number;

  @IsOptional()
  @ApiProperty({ description: 'The date and time of pickup', required: false })
  pickup_date?: Date;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'The amount of the quotation', required: false })
  quote_amount?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The accessorial charges for the shipment',
    required: false,
  })
  accessorial_charges?: number;

  @IsOptional()
  @IsEnum(NegotiationStateEnum)
  @ApiProperty({
    description: 'Indicates if the quotation is accepted',
    required: false,
  })
  negotiation_state?: NegotiationStateEnum;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The unique identifier for the Quote Manager',
    required: false,
  })
  quotation_manager_id: number;

  @IsOptional()
  @ApiProperty({
    description: 'The date and time of the quotation acceptance',
    required: false,
  })
  @IsEnum(NegotiationEnum)
  negotiating_status?: NegotiationEnum;

  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'The unique identifier for the shipment type' })
  shipment_type_id: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The unique identifier for the shipment category',
    required: false,
  })
  shipment_category_id?: number;

  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ description: 'The unique identifier for the customer' })
  customer_id: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    description: 'The unique identifier for the shipment order',
    required: false,
  })
  shipment_order_id?: number;

  @ValidateNested({ each: true })
  @Type(() => CreatePackageDto)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        // Ensure each package is properly instantiated as CreatePackageDto with all transforms applied
        if (Array.isArray(parsed)) {
          return parsed.map((pkg) =>
            plainToInstance(CreatePackageDto, pkg, {
              enableImplicitConversion: true,
              exposeDefaultValues: true,
            }),
          );
        }
        return parsed;
      } catch {
        return value;
      }
    }
    return value;
  })
  @IsOptional()
  @ApiProperty({
    description: 'An array of packages associated with the shipment',
    type: [CreatePackageDto],
    required: false,
  })
  packages?: CreatePackageDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.warn('Failed to parse documentFieldNames:', error);
        return [];
      }
    }
    return Array.isArray(value) ? value : [];
  })
  @ApiProperty({
    description:
      'Array of document field names corresponding to uploaded files',
    type: [String],
    required: false,
  })
  documentFieldNames?: string[];
}
