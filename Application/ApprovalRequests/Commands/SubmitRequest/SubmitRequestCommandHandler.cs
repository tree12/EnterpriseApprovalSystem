using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Commands.SubmitRequest;

public sealed class SubmitRequestCommandHandler : IRequestHandler<SubmitRequestCommand>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTime _clock;
    private readonly ApprovalChainResolver _chainResolver;
    private readonly IEmailNotificationService _email;
    private readonly AuditLogger _audit;

    public SubmitRequestCommandHandler(
        IApplicationDbContext db,
        ICurrentUserService currentUser,
        IDateTime clock,
        ApprovalChainResolver chainResolver,
        IEmailNotificationService email,
        AuditLogger audit)
    {
        _db = db;
        _currentUser = currentUser;
        _clock = clock;
        _chainResolver = chainResolver;
        _email = email;
        _audit = audit;
    }

    public async Task Handle(SubmitRequestCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        var entity = await _db.ApprovalRequests
            .Include(r => r.Steps)
            .Include(r => r.RequestedBy)
            .FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ApprovalRequest), request.Id);

        if (entity.RequestedById != userId)
            throw new ForbiddenAccessException("Only the original requester may submit this request.");

        if (entity.Steps.Count == 0)
        {
            var steps = await _chainResolver.BuildStepsAsync(entity.RequestedBy, entity.Amount, cancellationToken);
            foreach (var s in steps) entity.Steps.Add(s);
        }

        entity.Submit(_clock.UtcNow);

        _audit.Log(
            AuditActionType.Submitted,
            nameof(ApprovalRequest),
            entity.Id.ToString(),
            oldValue: nameof(RequestStatus.Draft),
            newValue: entity.Status.ToString());

        await _db.SaveChangesAsync(cancellationToken);

        var firstStep = entity.Steps.OrderBy(s => s.StepOrder).First();
        var approver = await _db.Employees.AsNoTracking().FirstAsync(e => e.Id == firstStep.ApproverId, cancellationToken);
        await _email.NotifyApproverAsync(approver.Email, approver.FullName, entity.RequestNumber, entity.Amount, cancellationToken);
    }
}
