using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Commands.RejectRequest;

[RequirePermission(Permissions.RequestApprove)]
public sealed record RejectRequestCommand(int Id, string Reason) : IRequest;
