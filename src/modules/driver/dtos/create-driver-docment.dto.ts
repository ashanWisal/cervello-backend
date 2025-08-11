import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateDriverDocumentMetaDto {
  @ApiProperty({
    description: 'Document type',
    required: false,
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({
    description: 'Document name',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Document description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}
