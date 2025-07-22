import { AssigneeStatusEnum } from '@app/modules/shipment/enums/assginee-status.enum';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export class AcceptRejectInviteDto {
  @ApiPropertyOptional({ enum: AssigneeStatusEnum })
  @IsEnum(AssigneeStatusEnum)
  assignee_status?: AssigneeStatusEnum;
}
