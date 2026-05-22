namespace ERAWFlow.Application.Common.Models;

public sealed record AuthenticatedUserDto(
    int Id,
    string Email,
    string FullName,
    int DepartmentId,
    IReadOnlyCollection<string> Roles,
    IReadOnlyCollection<string> Permissions);
