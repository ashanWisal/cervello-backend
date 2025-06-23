import { IsEnum, IsOptional } from 'class-validator';
import { JobStatusEnum } from '../enums/job-status.enum';

export class UpdateStatusDto {
  @IsOptional()
  @IsEnum(JobStatusEnum)
  status: JobStatusEnum;
}
