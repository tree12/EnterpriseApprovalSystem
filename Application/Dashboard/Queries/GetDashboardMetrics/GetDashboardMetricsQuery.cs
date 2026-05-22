using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using MediatR;

namespace ERAWFlow.Application.Dashboard.Queries.GetDashboardMetrics;

[RequirePermission(Permissions.DashboardView)]
public sealed record GetDashboardMetricsQuery : IRequest<DashboardMetricsDto>;
