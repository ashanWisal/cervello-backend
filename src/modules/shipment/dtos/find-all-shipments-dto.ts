import { Role } from '@app/modules/role/entities/role.entity';
import { DefaultStatusEnum } from '@app/shared/enums/default-status.enum';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export class FindAllShipmentsDto {
  @IsNumber()
  region_id: number;

  @IsNumber()
  role: Role;

  @IsOptional()
  @IsEnum(DefaultStatusEnum)
  is_negotiating?: DefaultStatusEnum;
}

export class FindAllShipmentsQueryDto {
  @IsOptional()
  @IsEnum(DefaultStatusEnum)
  is_negotiating?: DefaultStatusEnum;
}
