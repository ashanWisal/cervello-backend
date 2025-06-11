import { Role } from '@app/modules/role/entities/role.entity';
import { IsNumber } from 'class-validator';

export class FindAllShipmentsDto {
  @IsNumber()
  region_id: number;

  @IsNumber()
  role: Role;
}
