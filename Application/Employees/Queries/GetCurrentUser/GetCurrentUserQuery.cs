using MediatR;

namespace ERAWFlow.Application.Employees.Queries.GetCurrentUser;

public sealed record CurrentUserDto(
    int Id,
    string Email,
    string FullName,
    string DepartmentName,
    IReadOnlyCollection<string> Roles,
    IReadOnlyCollection<string> Permissions);

public sealed record GetCurrentUserQuery : IRequest<CurrentUserDto>;
