import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUrl,
  ValidateIf,
  IsOptional,
} from 'class-validator';
import { ChatMessageTypeEnum } from '../enums/chat.message.enum';

export class SendMessageDto {
  @IsOptional()
  @IsEnum(ChatMessageTypeEnum)
  type?: ChatMessageTypeEnum = ChatMessageTypeEnum.TEXT; // Default to TEXT type

  @IsString()
  @IsNotEmpty()
  message: string; // Renamed from 'message' to match your payload

  @ValidateIf((o) => o.type === ChatMessageTypeEnum.DOCUMENT)
  @IsUrl()
  @IsOptional()
  document_url?: string;

  @ValidateIf((o) => o.type === ChatMessageTypeEnum.QUOTATION)
  @IsNumber()
  shipment_id?: number;

  @ValidateIf((o) => o.type === ChatMessageTypeEnum.QUOTATION)
  @IsNumber()
  @IsOptional()
  quotation_amount?: number;

  @IsNumber()
  @IsNotEmpty()
  roomId: number;

  @IsNumber()
  @IsNotEmpty()
  userId: number;
}
