import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetEmployeesQueryDto {
  @ApiPropertyOptional({
    description: 'Filter employees by active status',
    example: 'true',
    required: false,
  })
  @IsOptional()
  @IsString()
  isActive?: string;
}
