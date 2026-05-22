using ERAWFlow.Domain.Common;
using FluentValidation;

namespace ERAWFlow.Application.ApprovalRequests.Commands.CreateDraft;

public sealed class CreateDraftCommandValidator : AbstractValidator<CreateDraftCommand>
{
    public CreateDraftCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Justification).NotEmpty().MaximumLength(2000);
        RuleFor(x => x.Amount)
            .GreaterThan(ApprovalLimits.MinAmount).WithMessage("Amount must be greater than 0.")
            .LessThanOrEqualTo(ApprovalLimits.MaxAmount).WithMessage($"Amount cannot exceed {ApprovalLimits.MaxAmount:N0}.");
        RuleFor(x => x.Type).IsInEnum();
    }
}
