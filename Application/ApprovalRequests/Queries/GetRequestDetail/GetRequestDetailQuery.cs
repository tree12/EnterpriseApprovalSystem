using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Queries.GetRequestDetail;

[RequirePermission(Permissions.RequestView)]
public sealed record GetRequestDetailQuery(int Id) : IRequest<ApprovalRequestDetailDto>;
