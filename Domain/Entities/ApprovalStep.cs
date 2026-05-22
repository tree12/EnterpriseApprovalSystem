using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Domain.Entities;

public class ApprovalStep
{
    public int Id { get; set; }

    public int ApprovalRequestId { get; set; }
    public ApprovalRequest ApprovalRequest { get; set; } = null!;

    public int StepOrder { get; set; }
    public RoleType RequiredRole { get; set; }

    public int ApproverId { get; set; }
    public Employee Approver { get; set; } = null!;

    public bool IsCompleted { get; set; }
    public bool? IsApproved { get; set; }
    public string? Comment { get; set; }
    public DateTime? CompletedAtUtc { get; set; }
}
