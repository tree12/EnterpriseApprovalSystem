using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Application.ApprovalRequests.Queries.GetRequestDetail;

public sealed record ApprovalStepDto(
    int StepOrder,
    RoleType RequiredRole,
    int ApproverId,
    string ApproverName,
    bool IsCompleted,
    bool? IsApproved,
    string? Comment,
    DateTime? CompletedAtUtc);

public sealed record AttachmentDto(
    int Id,
    string FileName,
    string ContentType,
    long SizeBytes,
    DateTime UploadedAtUtc);

public sealed record ApprovalRequestDetailDto(
    int Id,
    string RequestNumber,
    RequestType Type,
    string Title,
    string Justification,
    decimal Amount,
    RequestStatus Status,
    int RequestedById,
    string RequesterName,
    string DepartmentName,
    DateTime CreatedAtUtc,
    DateTime? SubmittedAtUtc,
    DateTime? FinalizedAtUtc,
    DateTime? PaidAtUtc,
    string? RejectionReason,
    IReadOnlyList<ApprovalStepDto> Steps,
    IReadOnlyList<AttachmentDto> Attachments);
