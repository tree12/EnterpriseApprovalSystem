using ERAWFlow.Application.Common.Models;
using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using ERAWFlow.Domain.Enums;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Queries.GetRequests;

public enum RequestScope
{
    Mine = 0,
    PendingMyApproval = 1,
    All = 2
}

[RequirePermission(Permissions.RequestView)]
public sealed record GetRequestsQuery(
    RequestScope Scope,
    RequestStatus? Status,
    int PageNumber = 1,
    int PageSize = 20) : IRequest<PaginatedList<ApprovalRequestSummaryDto>>;
