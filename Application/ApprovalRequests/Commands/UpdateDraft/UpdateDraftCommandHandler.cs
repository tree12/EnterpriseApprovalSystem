using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Commands.UpdateDraft;

public sealed class UpdateDraftCommandHandler : IRequestHandler<UpdateDraftCommand>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly AuditLogger _audit;

    public UpdateDraftCommandHandler(IApplicationDbContext db, ICurrentUserService currentUser, AuditLogger audit)
    {
        _db = db;
        _currentUser = currentUser;
        _audit = audit;
    }

    public async Task Handle(UpdateDraftCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        var entity = await _db.ApprovalRequests
            .FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ApprovalRequest), request.Id);

        if (entity.RequestedById != userId)
            throw new ForbiddenAccessException("Only the original requester may edit this draft.");

        var oldSnapshot = $"{entity.Title}|{entity.Amount:N2}|{entity.Type}";

        entity.UpdateDraft(request.Title, request.Justification, request.Amount, request.Type);

        _audit.Log(
            AuditActionType.Updated,
            nameof(ApprovalRequest),
            entity.Id.ToString(),
            oldValue: oldSnapshot,
            newValue: $"{entity.Title}|{entity.Amount:N2}|{entity.Type}");

        await _db.SaveChangesAsync(cancellationToken);
    }
}
