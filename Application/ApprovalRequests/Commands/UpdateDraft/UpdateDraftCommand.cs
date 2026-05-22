using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using ERAWFlow.Domain.Enums;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Commands.UpdateDraft;

[RequirePermission(Permissions.RequestCreate)]
public sealed record UpdateDraftCommand(
    int Id,
    RequestType Type,
    string Title,
    string Justification,
    decimal Amount) : IRequest;
