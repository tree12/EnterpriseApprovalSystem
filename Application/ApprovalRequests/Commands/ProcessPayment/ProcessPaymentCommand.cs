using ERAWFlow.Application.Common.Security;
using ERAWFlow.Domain.Common;
using MediatR;

namespace ERAWFlow.Application.ApprovalRequests.Commands.ProcessPayment;

[RequirePermission(Permissions.FinanceProcess)]
public sealed record ProcessPaymentCommand(int Id) : IRequest;
