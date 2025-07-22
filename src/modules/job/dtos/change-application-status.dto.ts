// dto/update-application-status.dto.ts
import { IsDateString, IsOptional } from 'class-validator';

export class ChangeApplicationStatusDto {
  @IsOptional()
  job_id: number;

  @IsOptional()
  applicant_id: number;

  @IsOptional()
  application_status: string;

  @IsOptional()
  @IsDateString()
  scheduled_at: string;
}
