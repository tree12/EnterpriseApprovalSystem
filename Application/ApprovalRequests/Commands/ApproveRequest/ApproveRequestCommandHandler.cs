using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Commands.ApproveRequest;

public sealed class ApproveRequestCommandHandler : IRequestHandler<ApproveRequestCommand>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTime _clock;
    private readonly IEmailNotificationService _email;
    private readonly AuditLogger _audit;

    public ApproveRequestCommandHandler(
        IApplicationDbContext db,
        ICurrentUserService currentUser,
        IDateTime clock,
        IEmailNotificationService email,
        AuditLogger audit)
    {
        _db = db;
        _currentUser = currentUser;
        _clock = clock;
        _email = email;
        _audit = audit;
    }

    public async Task Handle(ApproveRequestCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        var entity = await _db.ApprovalRequests
            .Include(r => r.Steps)  // <- ดึงพร้อม tracking
            .Include(r => r.RequestedBy)
            .FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ApprovalRequest), request.Id);

        var previousStatus = entity.Status;
        entity.Approve(userId, request.Comment, _clock.UtcNow); // <- mutate state

        _audit.Log(
            AuditActionType.Approved,
            nameof(ApprovalRequest),
            entity.Id.ToString(),
            oldValue: previousStatus.ToString(),
            newValue: entity.Status.ToString(),
            notes: request.Comment);    // <- log การกระทำ

        await _db.SaveChangesAsync(cancellationToken);

        var nextStep = entity.Steps
            .Where(s => !s.IsCompleted)
            .OrderBy(s => s.StepOrder)
            .FirstOrDefault();

        if (nextStep is not null)
        {
            var next = await _db.Employees.AsNoTracking().FirstAsync(e => e.Id == nextStep.ApproverId, cancellationToken);
            await _email.NotifyApproverAsync(next.Email, next.FullName, entity.RequestNumber, entity.Amount, cancellationToken);
        }
        else
        {
            await _email.NotifyRequesterStatusChangeAsync(
                entity.RequestedBy.Email,
                entity.RequestedBy.FullName,
                entity.RequestNumber,
                entity.Status.ToString(),
                null,
                cancellationToken);
        }
    }
}
