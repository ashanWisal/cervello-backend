// dto/update-application-status.dto.ts
import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsNotEmpty } from 'class-validator';
import { ApplicationStatusEnum } from '../enums/application-status.enum';

export class ChangeApplicationStatusDto {
  @IsNotEmpty()
  job_id: number;

  @IsNotEmpty()
  applicant_id: number;

  @IsNotEmpty()
  @IsEnum(ApplicationStatusEnum)
  application_status: ApplicationStatusEnum;

  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  scheduled_at: Date;
}
