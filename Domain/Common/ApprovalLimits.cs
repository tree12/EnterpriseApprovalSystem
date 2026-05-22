namespace ERAWFlow.Domain.Common;

public static class ApprovalLimits
{
    public const decimal MinAmount = 0m;
    public const decimal MaxAmount = 1_000_000m;
    public const decimal ManagerOnlyLimit = 10_000m;
    public const decimal DepartmentHeadLimit = 50_000m;
}
