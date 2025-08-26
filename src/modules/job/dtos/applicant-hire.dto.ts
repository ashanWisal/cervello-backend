// dto/update-application-status.dto.ts
import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { ApplicationStatusEnum } from '../enums/application-status.enum';

export class ApplicantHireDto {
  @IsNotEmpty()
  job_id: number;

  @IsOptional()
  @IsNotEmpty()
  applicant_id: number;

  @IsOptional()
  @IsEnum(ApplicationStatusEnum)
  application_status: ApplicationStatusEnum;
}
