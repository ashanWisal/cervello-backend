export class DashboardStatsDto {
  total_quotations_received: number;
  approved_quotations: number;
  completed_orders: number;
  rejected_quotations: number;
  revenue: number;
  registered_customers: number;
  total_employees: number;
}

export class DashboardQueryDto {
  start_date?: string;
  end_date?: string;
  region_id?: number;
}
