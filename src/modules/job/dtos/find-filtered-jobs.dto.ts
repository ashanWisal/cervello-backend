import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { JobStatusEnum } from '../enums/job-status.enum';

export class FindFilteredJobDto {
  @IsOptional()
  @IsEnum(JobStatusEnum)
  status?: JobStatusEnum;

  @IsOptional()
  @IsNumber()
  posted_by?: number;

  @IsOptional()
  @IsNumber()
  region_id?: number;
}
