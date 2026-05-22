using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Commands.RejectRequest;

public sealed class RejectRequestCommandHandler : IRequestHandler<RejectRequestCommand>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTime _clock;
    private readonly IEmailNotificationService _email;
    private readonly AuditLogger _audit;

    public RejectRequestCommandHandler(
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

    public async Task Handle(RejectRequestCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        var entity = await _db.ApprovalRequests
            .Include(r => r.Steps)
            .Include(r => r.RequestedBy)
            .FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ApprovalRequest), request.Id);

        var previousStatus = entity.Status;
        entity.Reject(userId, request.Reason, _clock.UtcNow);

        _audit.Log(
            AuditActionType.Rejected,
            nameof(ApprovalRequest),
            entity.Id.ToString(),
            oldValue: previousStatus.ToString(),
            newValue: entity.Status.ToString(),
            notes: request.Reason);

        await _db.SaveChangesAsync(cancellationToken);

        await _email.NotifyRequesterStatusChangeAsync(
            entity.RequestedBy.Email,
            entity.RequestedBy.FullName,
            entity.RequestNumber,
            entity.Status.ToString(),
            request.Reason,
            cancellationToken);
    }
}
