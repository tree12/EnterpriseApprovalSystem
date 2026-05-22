using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Application.ApprovalRequests.Queries.GetRequests;

public sealed record ApprovalRequestSummaryDto(
    int Id,
    string RequestNumber,
    RequestType Type,
    string Title,
    decimal Amount,
    RequestStatus Status,
    string RequesterName,
    string DepartmentName,
    DateTime CreatedAtUtc,
    DateTime? SubmittedAtUtc);
