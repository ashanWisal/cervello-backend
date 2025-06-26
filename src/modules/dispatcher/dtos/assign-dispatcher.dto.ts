import { IsNumber, IsOptional } from 'class-validator';

export class AssignDispatcherDto {
  @IsOptional()
  @IsNumber()
  dispatcher_id: number;
}
