using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Domain.Entities;

public class ApprovalRule
{
    public int Id { get; set; }
    public decimal MinAmountInclusive { get; set; }
    public decimal MaxAmountInclusive { get; set; }
    public RoleType RequiredRole { get; set; }
    public int StepOrder { get; set; }
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
