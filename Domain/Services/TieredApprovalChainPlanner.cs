using ERAWFlow.Domain.Common;
using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Domain.Services;

public static class TieredApprovalChainPlanner
{
    public static ApprovalChainPlan PlanFor(decimal amount)
    {
        var steps = new List<ApprovalChainStep>
        {
            new(1, RoleType.LineManager)
        };

        if (amount > ApprovalLimits.ManagerOnlyLimit)
            steps.Add(new ApprovalChainStep(2, RoleType.DepartmentHead));

        if (amount > ApprovalLimits.DepartmentHeadLimit)
            steps.Add(new ApprovalChainStep(3, RoleType.Executive));

        return new ApprovalChainPlan(steps);
    }
}
