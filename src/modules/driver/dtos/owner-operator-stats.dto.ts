import { ApiProperty } from '@nestjs/swagger';

export class OwnerOperatorStatsDto {
  @ApiProperty({
    description: 'Total shipments assigned to the owner-operator',
  })
  total_shipments: number;

  @ApiProperty({ description: 'Pending shipments (assignee_status = pending)' })
  pending_shipments: number;

  @ApiProperty({
    description: 'Approved shipments (assignee_status = accepted)',
  })
  approved_shipments: number;

  @ApiProperty({
    description: 'Rejected shipments (assignee_status = rejected)',
  })
  rejected_shipments: number;

  @ApiProperty({
    description: 'Completed shipments (delivery_status = delivered/completed)',
  })
  completed_shipments: number;
}
