using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Models;
using ERAWFlow.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Queries.GetRequests;

public sealed class GetRequestsQueryHandler : IRequestHandler<GetRequestsQuery, PaginatedList<ApprovalRequestSummaryDto>>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public GetRequestsQueryHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public Task<PaginatedList<ApprovalRequestSummaryDto>> Handle(GetRequestsQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        IQueryable<ApprovalRequest> query = _db.ApprovalRequests.AsNoTracking();

        query = request.Scope switch
        {
            RequestScope.Mine => query.Where(r => r.RequestedById == userId),
            RequestScope.PendingMyApproval => query.Where(r => r.Steps.Any(s => !s.IsCompleted && s.ApproverId == userId)
                                                               && r.Steps.OrderBy(s => s.StepOrder).First(s => !s.IsCompleted).ApproverId == userId),
            _ => query
        };

        if (request.Status.HasValue)
            query = query.Where(r => r.Status == request.Status.Value);

        var projected = query
            .OrderByDescending(r => r.CreatedAtUtc)
            .Select(r => new ApprovalRequestSummaryDto(
                r.Id,
                r.RequestNumber,
                r.Type,
                r.Title,
                r.Amount,
                r.Status,
                r.RequestedBy.FullName,
                r.Department.Name,
                r.CreatedAtUtc,
                r.SubmittedAtUtc));

        return PaginatedList<ApprovalRequestSummaryDto>.CreateAsync(projected, request.PageNumber, request.PageSize, cancellationToken);
    }
}
