using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Commands.SubmitRequest;

[RequirePermission(Permissions.RequestCreate)]
public sealed record SubmitRequestCommand(int Id) : IRequest;
