using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Application.Employees.Queries.GetCurrentUser;

public sealed class GetCurrentUserQueryHandler : IRequestHandler<GetCurrentUserQuery, CurrentUserDto>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public GetCurrentUserQueryHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<CurrentUserDto> Handle(GetCurrentUserQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenAccessException("Not authenticated.");

        var employee = await _db.Employees
            .AsNoTracking()
            .Include(e => e.Department)
            .Include(e => e.EmployeeRoles).ThenInclude(er => er.Role).ThenInclude(r => r.Permissions)
            .FirstOrDefaultAsync(e => e.Id == userId, cancellationToken)
            ?? throw new NotFoundException(nameof(Employee), userId);

        var roles = employee.EmployeeRoles.Select(er => er.Role.Name).Distinct().ToList();
        var permissions = employee.EmployeeRoles
            .SelectMany(er => er.Role.Permissions.Select(p => p.PermissionKey))
            .Distinct()
            .ToList();

        return new CurrentUserDto(employee.Id, employee.Email, employee.FullName, employee.Department.Name, roles, permissions);
    }
}
