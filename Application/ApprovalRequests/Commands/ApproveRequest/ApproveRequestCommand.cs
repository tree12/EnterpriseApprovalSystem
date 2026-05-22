using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Commands.ApproveRequest;

[RequirePermission(Permissions.RequestApprove)]
public sealed record ApproveRequestCommand(int Id, string? Comment) : IRequest;
