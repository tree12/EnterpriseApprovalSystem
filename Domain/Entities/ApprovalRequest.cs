using ERAWFlow.Domain.Common;
using ERAWFlow.Domain.Enums;
using ERAWFlow.Domain.Exceptions;

namespace ERAWFlow.Domain.Entities;

public class ApprovalRequest
{
    public int Id { get; set; }
    public string RequestNumber { get; set; } = string.Empty;
    public RequestType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Justification { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public RequestStatus Status { get; set; } = RequestStatus.Draft;

    public int RequestedById { get; set; }
    public Employee RequestedBy { get; set; } = null!;

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public DateTime CreatedAtUtc { get; set; }
    public DateTime? SubmittedAtUtc { get; set; }
    public DateTime? FinalizedAtUtc { get; set; }
    public DateTime? PaidAtUtc { get; set; }

    public string? RejectionReason { get; set; }
    public int? RejectedById { get; set; }

    public ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();
    public ICollection<ApprovalStep> Steps { get; set; } = new List<ApprovalStep>();

    public void UpdateDraft(string title, string justification, decimal amount, RequestType type)
    {
        if (Status != RequestStatus.Draft)
            throw new InvalidWorkflowStateException(Status, "UpdateDraft");

        ValidateAmount(amount);
        Title = title;
        Justification = justification;
        Amount = amount;
        Type = type;
    }

    public void Submit(DateTime nowUtc)
    {
        if (Status != RequestStatus.Draft)
            throw new InvalidWorkflowStateException(Status, "Submit");

        if (Steps.Count == 0)
            throw new BusinessRuleViolationException("Cannot submit a request without an approval chain.");

        ValidateAmount(Amount);
        Status = NextPendingStatus(stepOrder: 1);
        SubmittedAtUtc = nowUtc;
    }

    public ApprovalStep Approve(int approverId, string? comment, DateTime nowUtc)
    {
        var step = GetActiveStepForApprover(approverId, "Approve");

        step.IsCompleted = true;
        step.IsApproved = true;
        step.Comment = comment;
        step.CompletedAtUtc = nowUtc;

        var nextStep = Steps
            .Where(s => !s.IsCompleted)
            .OrderBy(s => s.StepOrder)
            .FirstOrDefault();

        if (nextStep is null)
        {
            Status = RequestStatus.Approved;
            FinalizedAtUtc = nowUtc;
        }
        else
        {
            Status = NextPendingStatus(nextStep.StepOrder);
        }

        return step;
    }

    public ApprovalStep Reject(int approverId, string reason, DateTime nowUtc)
    {
        if (string.IsNullOrWhiteSpace(reason))
            throw new BusinessRuleViolationException("Rejection reason is required.");

        var step = GetActiveStepForApprover(approverId, "Reject");

        step.IsCompleted = true;
        step.IsApproved = false;
        step.Comment = reason;
        step.CompletedAtUtc = nowUtc;

        Status = RequestStatus.Rejected;
        RejectionReason = reason;
        RejectedById = approverId;
        FinalizedAtUtc = nowUtc;

        return step;
    }

    public void MarkPaid(DateTime nowUtc)
    {
        if (Status != RequestStatus.Approved)
            throw new InvalidWorkflowStateException(Status, "MarkPaid");

        Status = RequestStatus.Paid;
        PaidAtUtc = nowUtc;
    }

    private ApprovalStep GetActiveStepForApprover(int approverId, string action)
    {
        if (Status is not (RequestStatus.PendingManager or RequestStatus.PendingHead or RequestStatus.PendingExecutive))
            throw new InvalidWorkflowStateException(Status, action);

        var step = Steps
            .Where(s => !s.IsCompleted)
            .OrderBy(s => s.StepOrder)
            .FirstOrDefault()
            ?? throw new InvalidWorkflowStateException(Status, action);

        if (step.ApproverId != approverId)
            throw new BusinessRuleViolationException("You are not the assigned approver for this request at this step.");

        return step;
    }

    private static RequestStatus NextPendingStatus(int stepOrder) => stepOrder switch
    {
        1 => RequestStatus.PendingManager,
        2 => RequestStatus.PendingHead,
        3 => RequestStatus.PendingExecutive,
        _ => RequestStatus.PendingExecutive
    };

    private static void ValidateAmount(decimal amount)
    {
        if (amount <= ApprovalLimits.MinAmount)
            throw new BusinessRuleViolationException("Amount must be greater than 0.");
        if (amount > ApprovalLimits.MaxAmount)
            throw new BusinessRuleViolationException($"Amount cannot exceed {ApprovalLimits.MaxAmount:N0}.");
    }
}
