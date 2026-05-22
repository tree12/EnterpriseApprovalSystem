using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Commands.CreateDraft;

public sealed class CreateDraftCommandHandler : IRequestHandler<CreateDraftCommand, int>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IDateTime _clock;
    private readonly AuditLogger _audit;

    public CreateDraftCommandHandler(
        IApplicationDbContext db,
        ICurrentUserService currentUser,
        IDateTime clock,
        AuditLogger audit)
    {
        _db = db;
        _currentUser = currentUser;
        _clock = clock;
        _audit = audit;
    }

    public async Task<int> Handle(CreateDraftCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        var requester = await _db.Employees
            .FirstOrDefaultAsync(e => e.Id == userId, cancellationToken)
            ?? throw new NotFoundException(nameof(Employee), userId);

        var entity = new ApprovalRequest
        {
            RequestNumber = GenerateRequestNumber(_clock.UtcNow),
            Type = request.Type,
            Title = request.Title,
            Justification = request.Justification,
            Amount = request.Amount,
            Status = RequestStatus.Draft,
            RequestedById = requester.Id,
            DepartmentId = requester.DepartmentId,
            CreatedAtUtc = _clock.UtcNow
        };

        _db.ApprovalRequests.Add(entity);
        await _db.SaveChangesAsync(cancellationToken);

        _audit.Log(
            AuditActionType.Created,
            nameof(ApprovalRequest),
            entity.Id.ToString(),
            newValue: $"Draft #{entity.RequestNumber} amount {entity.Amount:N2}");

        await _db.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }

    private static string GenerateRequestNumber(DateTime utcNow)
        => $"REQ-{utcNow:yyyyMMddHHmmss}-{Guid.NewGuid().ToString("N").AsSpan(0, 6)}";
}
