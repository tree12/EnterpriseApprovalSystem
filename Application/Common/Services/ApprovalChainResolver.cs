using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using ERAWFlow.Domain.Exceptions;
using ERAWFlow.Domain.Services;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.Common.Services;

public sealed class ApprovalChainResolver
{
    private readonly IApplicationDbContext _db;

    public ApprovalChainResolver(IApplicationDbContext db) => _db = db;

    public async Task<List<ApprovalStep>> BuildStepsAsync(Employee requester, decimal amount, CancellationToken cancellationToken)
    {
        var plan = TieredApprovalChainPlanner.PlanFor(amount);
        var steps = new List<ApprovalStep>(plan.Steps.Count);

        foreach (var planStep in plan.Steps)
        {
            var approverId = await ResolveApproverAsync(planStep.RequiredRole, requester, cancellationToken)
                ?? throw new BusinessRuleViolationException($"No approver available for role '{planStep.RequiredRole}'.");

            steps.Add(new ApprovalStep
            {
                StepOrder = planStep.StepOrder,
                RequiredRole = planStep.RequiredRole,
                ApproverId = approverId,
                IsCompleted = false
            });
        }

        return steps;
    }

    private async Task<int?> ResolveApproverAsync(RoleType role, Employee requester, CancellationToken cancellationToken)
    {
        if (role == RoleType.LineManager)
            return requester.LineManagerId;

        if (role == RoleType.DepartmentHead)
        {
            var dept = await _db.Departments.AsNoTracking().FirstOrDefaultAsync(d => d.Id == requester.DepartmentId, cancellationToken);
            return dept?.DepartmentHeadId;
        }

        var firstWithRole = await _db.EmployeeRoles
            .AsNoTracking()
            .Where(er => er.Role.Type == role && er.Employee.IsActive && er.EmployeeId != requester.Id)
            .Select(er => (int?)er.EmployeeId)
            .FirstOrDefaultAsync(cancellationToken);

        return firstWithRole;
    }
}
