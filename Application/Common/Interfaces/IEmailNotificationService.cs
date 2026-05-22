namespace ERAWFlow.Application.Common.Interfaces;

public interface IEmailNotificationService
{
    Task NotifyApproverAsync(string toEmail, string approverName, string requestNumber, decimal amount, CancellationToken cancellationToken);
    Task NotifyRequesterStatusChangeAsync(string toEmail, string requesterName, string requestNumber, string newStatus, string? reason, CancellationToken cancellationToken);
}
