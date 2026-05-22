using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.Dashboard.Queries.GetDashboardMetrics;

public sealed class GetDashboardMetricsQueryHandler : IRequestHandler<GetDashboardMetricsQuery, DashboardMetricsDto>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTime _clock;

    public GetDashboardMetricsQueryHandler(
        IApplicationDbContext db,
        ICurrentUserService currentUser,
        IDateTime clock)
    {
        _db = db;
        _currentUser = currentUser;
        _clock = clock;
    }

    public async Task<DashboardMetricsDto> Handle(GetDashboardMetricsQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        var now = _clock.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var nextMonthStart = monthStart.AddMonths(1);

        var pendingForMe = await _db.ApprovalSteps
            .AsNoTracking()
            .Where(s => !s.IsCompleted
                        && s.ApproverId == userId
                        && s.ApprovalRequest.Steps
                            .Where(o => !o.IsCompleted)
                            .OrderBy(o => o.StepOrder)
                            .First().Id == s.Id)
            .CountAsync(cancellationToken);

        var approvedScope = _db.ApprovalRequests
            .AsNoTracking()
            .Where(r => (r.Status == RequestStatus.Approved || r.Status == RequestStatus.Paid)
                        && r.FinalizedAtUtc != null
                        && r.FinalizedAtUtc >= monthStart
                        && r.FinalizedAtUtc < nextMonthStart);

        var totalApproved = await approvedScope.SumAsync(r => (decimal?)r.Amount, cancellationToken) ?? 0m;

        var byDepartment = await approvedScope
            .GroupBy(r => new { r.DepartmentId, r.Department.Name })
            .Select(g => new DepartmentApprovedTotalDto(
                g.Key.DepartmentId,
                g.Key.Name,
                g.Sum(x => x.Amount),
                g.Count()))
            .OrderByDescending(x => x.TotalAmount)
            .ToListAsync(cancellationToken);

        return new DashboardMetricsDto(pendingForMe, totalApproved, now.Year, now.Month, byDepartment);
    }
}
