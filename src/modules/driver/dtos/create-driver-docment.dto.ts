import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDriverDocumentMetaDto {
  @IsNotEmpty()
  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
