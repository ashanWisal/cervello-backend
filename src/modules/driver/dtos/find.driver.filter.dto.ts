import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { DriverTypeEnum } from '../Enums/driver-type.enum';

export class FindAllDriverFilterDto {
  @ApiPropertyOptional({ type: Number, description: 'Region ID' })
  @IsOptional()
  @IsNumber()
  region_id?: number;

  @ApiPropertyOptional({ type: Number, description: 'Driver ID' })
  @IsOptional()
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({ enum: UserRoleEnum, description: 'User Role' })
  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Company employee or not',
  })
  @IsOptional()
  is_company_employee?: boolean;

  @ApiPropertyOptional({ enum: DriverTypeEnum, description: 'Driver Type' })
  @IsOptional()
  @IsEnum(DriverTypeEnum)
  driver_type?: DriverTypeEnum;

  @ApiPropertyOptional({ type: Number, description: 'Created By User ID' })
  @IsOptional()
  @IsNumber()
  created_by_id?: number;
}
