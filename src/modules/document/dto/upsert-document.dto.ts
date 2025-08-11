import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';

export class UpsertDocumentDto {
  @ApiProperty()
  @IsOptional()
  id?: number;

  @ApiProperty()
  @IsOptional()
  name?: string;

  @ApiProperty({
    enum: DocumentTypeEnum,
    description: 'The type of document',
  })
  @IsNotEmpty()
  @IsEnum(DocumentTypeEnum)
  type: DocumentTypeEnum;

  @ApiProperty()
  @IsOptional()
  description?: string;

  @ApiProperty()
  mime_type?: string;

  @ApiProperty()
  file_base64?: string;
}
