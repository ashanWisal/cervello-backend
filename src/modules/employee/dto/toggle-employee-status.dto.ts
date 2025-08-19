import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EmployeeStatusAction } from '@app/shared/enums/employee-status.enum';

export class ToggleEmployeeStatusDto {
  @ApiProperty({
    description: 'Action to perform on employee status',
    enum: EmployeeStatusAction,
    example: EmployeeStatusAction.DEACTIVATE,
  })
  @IsNotEmpty()
  @IsEnum(EmployeeStatusAction)
  action: EmployeeStatusAction;
}
