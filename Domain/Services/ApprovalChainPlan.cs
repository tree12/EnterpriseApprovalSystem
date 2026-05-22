using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Domain.Services;

public sealed record ApprovalChainStep(int StepOrder, RoleType RequiredRole);

public sealed record ApprovalChainPlan(IReadOnlyList<ApprovalChainStep> Steps);
