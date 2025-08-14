import { IsOptional, IsDateString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class DashboardQueryDto {
  @ApiProperty({
    description:
      'Start date for filtering dashboard data (ISO 8601 date format)',
    type: String,
    format: 'date',
    required: false,
    example: '2024-01-01',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$',
  })
  @IsOptional()
  @IsDateString()
  start_date?: string;

  @ApiProperty({
    description: 'End date for filtering dashboard data (ISO 8601 date format)',
    type: String,
    format: 'date',
    required: false,
    example: '2024-12-31',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$',
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiProperty({
    description:
      'Region/Country ID for filtering data by pickup or drop-off location',
    type: Number,
    required: false,
    minimum: 1,
    example: 1,
    examples: {
      usa: {
        value: 1,
        summary: 'United States',
        description: 'Filter by US region',
      },
      canada: {
        value: 2,
        summary: 'Canada',
        description: 'Filter by Canadian region',
      },
    },
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  region_id?: number;
}
