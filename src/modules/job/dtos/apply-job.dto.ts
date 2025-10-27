import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class ApplyJobDto {
  @ApiProperty({
    description: 'User ID of the applicant',
    example: 1,
    type: Number,
  })
  @IsNotEmpty()
  @IsNumber()
  user_id: number;

  @ApiProperty({
    description: 'Job ID to apply for',
    example: 1,
    type: Number,
  })
  @IsNotEmpty()
  @IsNumber()
  job_id: number;
}
