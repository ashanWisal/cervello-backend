import { IsOptional } from 'class-validator';

export class CreateApplicantDto {
  @IsOptional()
  resume_url?: string;
  @IsOptional()
  cover_letter?: string;
  @IsOptional()
  user_id?: number;
}
