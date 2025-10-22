import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class UploadDocumentDto {
  @IsString()
  @IsNotEmpty()
  documentType: string;

  @IsNumber()
  @IsNotEmpty()
  roomId: number;
}
