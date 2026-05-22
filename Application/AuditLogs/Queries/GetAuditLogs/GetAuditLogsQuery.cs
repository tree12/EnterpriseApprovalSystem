using ERAWFlow.Application.Common.Models;
using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using ERAWFlow.Domain.Enums;
using MediatR;

namespace ERAWFlow.Application.AuditLogs.Queries.GetAuditLogs;

public sealed record AuditLogDto(
    long Id,
    DateTime TimestampUtc,
    int? UserId,
    string? UserName,
    AuditActionType ActionType,
    string EntityName,
    string EntityId,
    string? OldValue,
    string? NewValue,
    string? Notes);

[RequirePermission(Permissions.AuditView)]
public sealed record GetAuditLogsQuery(
    string? EntityName = null,
    string? EntityId = null,
    int PageNumber = 1,
    int PageSize = 20) : IRequest<PaginatedList<AuditLogDto>>;
