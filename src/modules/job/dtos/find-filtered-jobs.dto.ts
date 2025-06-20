import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { JobStatusEnum } from '../enums/jobs-status.enum';

export class FindFilteredJobDto {
  @IsOptional()
  @IsEnum(JobStatusEnum)
  status?: JobStatusEnum;

  @IsOptional()
  @IsNumber()
  posted_by?: number;
}
