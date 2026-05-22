using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Domain.Entities;

public class AuditLog
{
    public long Id { get; set; }
    public DateTime TimestampUtc { get; set; }

    public int? UserId { get; set; }
    public Employee? User { get; set; }

    public AuditActionType ActionType { get; set; }
    public string EntityName { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;

    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public string? Notes { get; set; }
}
