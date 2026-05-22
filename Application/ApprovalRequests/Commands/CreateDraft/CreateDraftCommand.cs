using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using ERAWFlow.Domain.Enums;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Commands.CreateDraft;

[RequirePermission(Permissions.RequestCreate)]
public sealed record CreateDraftCommand(
    RequestType Type,
    string Title,
    string Justification,
    decimal Amount) : IRequest<int>;
