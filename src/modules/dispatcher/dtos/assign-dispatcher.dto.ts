import { IsNumber } from 'class-validator';

export class AssignDispatcherDto {
  @IsNumber()
  dispatcher_id: number;
}
