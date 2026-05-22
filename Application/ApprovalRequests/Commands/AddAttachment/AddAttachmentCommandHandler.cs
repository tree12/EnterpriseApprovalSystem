using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using ERAWFlow.Domain.Exceptions;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Commands.AddAttachment;

public sealed class AddAttachmentCommandHandler : IRequestHandler<AddAttachmentCommand, int>
{
    private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "application/pdf",
        "image/jpeg",
        "image/jpg",
        "image/png"
    };

    private const long MaxSizeBytes = 10 * 1024 * 1024;

    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IAttachmentStorage _storage;
    private readonly IDateTime _clock;
    private readonly AuditLogger _audit;

    public AddAttachmentCommandHandler(
        IApplicationDbContext db,
        ICurrentUserService currentUser,
        IAttachmentStorage storage,
        IDateTime clock,
        AuditLogger audit)
    {
        _db = db;
        _currentUser = currentUser;
        _storage = storage;
        _clock = clock;
        _audit = audit;
    }

    public async Task<int> Handle(AddAttachmentCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        if (request.SizeBytes <= 0 || request.SizeBytes > MaxSizeBytes)
            throw new BusinessRuleViolationException($"Attachment size must be between 1 byte and {MaxSizeBytes} bytes.");

        if (!AllowedContentTypes.Contains(request.ContentType))
            throw new BusinessRuleViolationException("Only PDF and JPG/PNG images are allowed.");

        var entity = await _db.ApprovalRequests
            .FirstOrDefaultAsync(r => r.Id == request.RequestId, cancellationToken)
            ?? throw new NotFoundException(nameof(ApprovalRequest), request.RequestId);

        if (entity.RequestedById != userId)
            throw new ForbiddenAccessException("Only the original requester may add attachments.");

        if (entity.Status != RequestStatus.Draft)
            throw new InvalidWorkflowStateException(entity.Status, "AddAttachment");

        var storagePath = await _storage.SaveAsync(request.FileName, request.Content, cancellationToken);

        var attachment = new Attachment
        {
            ApprovalRequestId = entity.Id,
            FileName = request.FileName,
            ContentType = request.ContentType,
            SizeBytes = request.SizeBytes,
            StoragePath = storagePath,
            UploadedById = userId,
            UploadedAtUtc = _clock.UtcNow
        };

        _db.Attachments.Add(attachment);

        _audit.Log(
            AuditActionType.AttachmentAdded,
            nameof(ApprovalRequest),
            entity.Id.ToString(),
            newValue: $"{attachment.FileName} ({attachment.SizeBytes} bytes)");

        await _db.SaveChangesAsync(cancellationToken);
        return attachment.Id;
    }
}
