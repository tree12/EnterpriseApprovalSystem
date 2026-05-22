// Mirrors Application/Dashboard/Queries/GetDashboardMetrics/DashboardMetricsDto.cs.
export interface DepartmentApprovedTotal {
  departmentId: number;
  departmentName: string;
  totalAmount: number;
  requestCount: number;
}

export interface DashboardMetrics {
  pendingTasksForMe: number;
  totalApprovedThisMonth: number;
  year: number;
  month: number;
  approvedByDepartmentThisMonth: DepartmentApprovedTotal[];
}
