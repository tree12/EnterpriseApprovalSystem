using ERAWFlow.Application.Common.Interfaces;

namespace ERAWFlow.Infrastructure.Services;

public sealed class DateTimeService : IDateTime
{
    public DateTime UtcNow => DateTime.UtcNow;
}
