using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.ApprovalRequests.Queries.GetRequestDetail;

public sealed class GetRequestDetailQueryHandler : IRequestHandler<GetRequestDetailQuery, ApprovalRequestDetailDto>
{
    private readonly IApplicationDbContext _db;

    public GetRequestDetailQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<ApprovalRequestDetailDto> Handle(GetRequestDetailQuery request, CancellationToken cancellationToken)
    {
        var dto = await _db.ApprovalRequests
            .AsNoTracking()
            .Where(r => r.Id == request.Id)
            .Select(r => new ApprovalRequestDetailDto(
                r.Id,
                r.RequestNumber,
                r.Type,
                r.Title,
                r.Justification,
                r.Amount,
                r.Status,
                r.RequestedById,
                r.RequestedBy.FullName,
                r.Department.Name,
                r.CreatedAtUtc,
                r.SubmittedAtUtc,
                r.FinalizedAtUtc,
                r.PaidAtUtc,
                r.RejectionReason,
                r.Steps
                    .OrderBy(s => s.StepOrder)
                    .Select(s => new ApprovalStepDto(
                        s.StepOrder,
                        s.RequiredRole,
                        s.ApproverId,
                        s.Approver.FullName,
                        s.IsCompleted,
                        s.IsApproved,
                        s.Comment,
                        s.CompletedAtUtc))
                    .ToList(),
                r.Attachments
                    .Select(a => new AttachmentDto(a.Id, a.FileName, a.ContentType, a.SizeBytes, a.UploadedAtUtc))
                    .ToList()))
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException(nameof(ApprovalRequest), request.Id);

        return dto;
    }
}
