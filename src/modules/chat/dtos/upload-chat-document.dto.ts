import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class UploadChatDocumentDto {
  @IsString()
  @IsNotEmpty()
  documentType: string;

  @IsNumber()
  @IsNotEmpty()
  roomId: number;
}
