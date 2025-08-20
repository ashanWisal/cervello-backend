import { IsOptional, IsBooleanString } from 'class-validator';

export class FindEmployeesFilterDto {
  @IsOptional()
  @IsBooleanString()
  isActive?: string | boolean;
}
