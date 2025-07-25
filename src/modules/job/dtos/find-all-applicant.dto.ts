import { IsOptional } from 'class-validator';

export class FindAllApplicantDto {
  @IsOptional()
  job_id?: number;

  @IsOptional()
  application_status?: string;
}
