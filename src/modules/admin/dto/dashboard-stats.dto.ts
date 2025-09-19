import { ApiProperty } from '@nestjs/swagger';

export class DashboardStatsDto {
  @ApiProperty({
    description: 'Total number of quotation requests received from customers',
    type: Number,
    example: 150,
    minimum: 0,
  })
  total_quotations_received: number;

  @ApiProperty({
    description: 'Number of quotations with negotiation_state = ACCEPTED',
    type: Number,
    example: 85,
    minimum: 0,
  })
  approved_quotations: number;

  @ApiProperty({
    description: 'Number of shipment orders with order_status = COMPLETED',
    type: Number,
    example: 72,
    minimum: 0,
  })
  completed_orders: number;

  @ApiProperty({
    description: 'Number of quotations with negotiation_state = REJECTED',
    type: Number,
    example: 23,
    minimum: 0,
  })
  rejected_quotations: number;

  @ApiProperty({
    description:
      'Total revenue from all shipments with confirmed orders (any shipment that has a shipment_order record). Calculated by summing quote_amount from shipments table where shipment_orders exist.',
    type: Number,
    example: 125000.5,
    minimum: 0,
    format: 'float',
  })
  revenue: number;

  @ApiProperty({
    description: 'Total number of registered customers in the system',
    type: Number,
    example: 98,
    minimum: 0,
  })
  registered_customers: number;

  @ApiProperty({
    description:
      'Total number of employees visible to current user based on role hierarchy',
    type: Number,
    example: 45,
    minimum: 0,
    examples: {
      super_admin: {
        value: 45,
        summary: 'Super Admin view',
        description: 'Can see all employee types including admins',
      },
      admin: {
        value: 38,
        summary: 'Admin view',
        description: 'Can see HR, Quote Managers, Dispatchers, W2 drivers',
      },
      hr: {
        value: 25,
        summary: 'HR view',
        description: 'Can see Quote Managers, Dispatchers, W2 drivers only',
      },
    },
  })
  total_employees: number;

  @ApiProperty({
    description: 'Total number of jobs created by HR users in the region',
    type: Number,
    example: 12,
    minimum: 0,
  })
  total_jobs_created_by_hr: number;
}
