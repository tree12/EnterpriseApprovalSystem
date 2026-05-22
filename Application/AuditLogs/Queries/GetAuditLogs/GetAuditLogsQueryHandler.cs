using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Models;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.AuditLogs.Queries.GetAuditLogs;

public sealed class GetAuditLogsQueryHandler : IRequestHandler<GetAuditLogsQuery, PaginatedList<AuditLogDto>>
{
    private readonly IApplicationDbContext _db;

    public GetAuditLogsQueryHandler(IApplicationDbContext db) => _db = db;

    public Task<PaginatedList<AuditLogDto>> Handle(GetAuditLogsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.AuditLogs.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.EntityName))
            query = query.Where(a => a.EntityName == request.EntityName);

        if (!string.IsNullOrWhiteSpace(request.EntityId))
            query = query.Where(a => a.EntityId == request.EntityId);

        var projected = query
            .OrderByDescending(a => a.TimestampUtc)
            .Select(a => new AuditLogDto(
                a.Id,
                a.TimestampUtc,
                a.UserId,
                a.User != null ? a.User.FullName : null,
                a.ActionType,
                a.EntityName,
                a.EntityId,
                a.OldValue,
                a.NewValue,
                a.Notes));

        return PaginatedList<AuditLogDto>.CreateAsync(projected, request.PageNumber, request.PageSize, cancellationToken);
    }
}
