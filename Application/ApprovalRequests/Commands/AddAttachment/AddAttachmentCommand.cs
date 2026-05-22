using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Commands.AddAttachment;

[RequirePermission(Permissions.RequestCreate)]
public sealed record AddAttachmentCommand(
    int RequestId,
    string FileName,
    string ContentType,
    long SizeBytes,
    Stream Content) : IRequest<int>;
