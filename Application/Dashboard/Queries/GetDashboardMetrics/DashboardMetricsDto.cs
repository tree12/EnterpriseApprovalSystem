namespace ERAWFlow.Application.Dashboard.Queries.GetDashboardMetrics;

public sealed record DepartmentApprovedTotalDto(int DepartmentId, string DepartmentName, decimal TotalAmount, int RequestCount);

public sealed record DashboardMetricsDto(
    int PendingTasksForMe,
    decimal TotalApprovedThisMonth,
    int Year,
    int Month,
    IReadOnlyList<DepartmentApprovedTotalDto> ApprovedByDepartmentThisMonth);
