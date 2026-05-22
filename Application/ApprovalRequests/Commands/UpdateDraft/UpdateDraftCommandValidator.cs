using ERAWFlow.Domain.Common;
using FluentValidation;

namespace ERAWFlow.Application.ApprovalRequests.Commands.UpdateDraft;

public sealed class UpdateDraftCommandValidator : AbstractValidator<UpdateDraftCommand>
{
    public UpdateDraftCommandValidator()
    {
        RuleFor(x => x.Id).GreaterThan(0);
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Justification).NotEmpty().MaximumLength(2000);
        RuleFor(x => x.Amount)
            .GreaterThan(ApprovalLimits.MinAmount)
            .LessThanOrEqualTo(ApprovalLimits.MaxAmount);
        RuleFor(x => x.Type).IsInEnum();
    }
}
