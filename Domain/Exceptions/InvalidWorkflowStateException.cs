using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Domain.Exceptions;

public sealed class InvalidWorkflowStateException : DomainException
{
    public RequestStatus CurrentStatus { get; }
    public string AttemptedAction { get; }

    public InvalidWorkflowStateException(RequestStatus currentStatus, string attemptedAction)
        : base($"Cannot perform action '{attemptedAction}' while request is in status '{currentStatus}'.")
    {
        CurrentStatus = currentStatus;
        AttemptedAction = attemptedAction;
    }
}
