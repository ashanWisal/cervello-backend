// dto/update-application-status.dto.ts
import { IsNotEmpty, IsOptional } from 'class-validator';

export class ApplicantHireDto {
  @IsNotEmpty()
  job_id: number;

  @IsOptional()
  @IsNotEmpty()
  applicant_id: number;
}
