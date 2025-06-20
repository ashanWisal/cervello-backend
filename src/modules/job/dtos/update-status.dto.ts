import { IsEnum, IsOptional } from 'class-validator';
import { JobStatusEnum } from '../enums/jobs-status.enum';

export class UpdateStatusDto {
  @IsOptional()
  @IsEnum(JobStatusEnum)
  status: JobStatusEnum;
}
