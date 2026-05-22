using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Commands.ProcessPayment;

public sealed class ProcessPaymentCommandHandler : IRequestHandler<ProcessPaymentCommand>
{
    private readonly IApplicationDbContext _db;
    private readonly IDateTime _clock;
    private readonly IEmailNotificationService _email;
    private readonly AuditLogger _audit;

    public ProcessPaymentCommandHandler(
        IApplicationDbContext db,
        IDateTime clock,
        IEmailNotificationService email,
        AuditLogger audit)
    {
        _db = db;
        _clock = clock;
        _email = email;
        _audit = audit;
    }

    public async Task Handle(ProcessPaymentCommand request, CancellationToken cancellationToken)
    {
        var entity = await _db.ApprovalRequests
            .Include(r => r.RequestedBy)
            .FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ApprovalRequest), request.Id);

        var previousStatus = entity.Status;
        entity.MarkPaid(_clock.UtcNow);

        _audit.Log(
            AuditActionType.Paid,
            nameof(ApprovalRequest),
            entity.Id.ToString(),
            oldValue: previousStatus.ToString(),
            newValue: entity.Status.ToString());

        await _db.SaveChangesAsync(cancellationToken);

        await _email.NotifyRequesterStatusChangeAsync(
            entity.RequestedBy.Email,
            entity.RequestedBy.FullName,
            entity.RequestNumber,
            entity.Status.ToString(),
            null,
            cancellationToken);
    }
}
