using ERAWFlow.Application.Common.Interfaces;
using Microsoft.Extensions.Logging;

namespace ERAWFlow.Infrastructure.Services;

public sealed class EmailNotificationService : IEmailNotificationService
{
    private readonly ILogger<EmailNotificationService> _logger;

    public EmailNotificationService(ILogger<EmailNotificationService> logger) => _logger = logger;

    public Task NotifyApproverAsync(string toEmail, string approverName, string requestNumber, decimal amount, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "[Email] To approver {Approver} <{Email}>: request {RequestNumber} (amount {Amount:N2}) is waiting for your approval.",
            approverName, toEmail, requestNumber, amount);
        return Task.CompletedTask;
    }

    public Task NotifyRequesterStatusChangeAsync(string toEmail, string requesterName, string requestNumber, string newStatus, string? reason, CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "[Email] To requester {Requester} <{Email}>: request {RequestNumber} status changed to {Status}. Reason: {Reason}",
            requesterName, toEmail, requestNumber, newStatus, reason ?? "-");
        return Task.CompletedTask;
    }
}
