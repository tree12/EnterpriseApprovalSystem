using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Application.Common.Services;

public sealed class AuditLogger
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTime _clock;

    public AuditLogger(IApplicationDbContext db, ICurrentUserService currentUser, IDateTime clock)
    {
        _db = db;
        _currentUser = currentUser;
        _clock = clock;
    }

    public void Log(
        AuditActionType action,
        string entityName,
        string entityId,
        string? oldValue = null,
        string? newValue = null,
        string? notes = null)
    {
        _db.AuditLogs.Add(new AuditLog
        {
            TimestampUtc = _clock.UtcNow,
            UserId = _currentUser.UserId,
            ActionType = action,
            EntityName = entityName,
            EntityId = entityId,
            OldValue = oldValue,
            NewValue = newValue,
            Notes = notes
        });
    }
}
