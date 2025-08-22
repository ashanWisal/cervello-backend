// In update-employee.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateEmployeeDto } from './create-employee.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional } from 'class-validator';

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {
  @IsOptional()
  @IsInt()
  @ApiProperty({
    description: 'ID of the dispatcher record (when role is DISPATCHER)',
    required: false,
  })
  employee_id?: number;
}
