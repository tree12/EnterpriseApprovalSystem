using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Domain.Common;
using ERAWFlow.Domain.Entities;
using ERAWFlow.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace ERAWFlow.Infrastructure.Persistence;

public sealed class ApplicationDbContextSeeder
{
    private readonly ApplicationDbContext _db;
    private readonly IIdentityService _identity;
    private readonly IDateTime _clock;

    public ApplicationDbContextSeeder(ApplicationDbContext db, IIdentityService identity, IDateTime clock)
    {
        _db = db;
        _identity = identity;
        _clock = clock;
    }

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        await _db.Database.MigrateAsync(cancellationToken);

        await SeedRolesAsync(cancellationToken);
        await SeedDepartmentsAndUsersAsync(cancellationToken);
        await SeedApprovalRulesAsync(cancellationToken);

        await _db.SaveChangesAsync(cancellationToken);
    }

    private async Task SeedRolesAsync(CancellationToken ct)
    {
        //Check if exist not insert again.
        if (await _db.Roles.AnyAsync(ct)) return;

        var roleMap = new (RoleType Type, string Name, string[] Perms)[]
        {
            (RoleType.Employee, "Employee", new[] { Permissions.RequestCreate, Permissions.RequestView }),
            (RoleType.LineManager, "Line Manager", new[] { Permissions.RequestCreate, Permissions.RequestView, Permissions.RequestApprove, Permissions.DashboardView }),
            (RoleType.DepartmentHead, "Department Head", new[] { Permissions.RequestCreate, Permissions.RequestView, Permissions.RequestApprove, Permissions.DashboardView }),
            (RoleType.Executive, "Executive", new[] { Permissions.RequestCreate, Permissions.RequestView, Permissions.RequestApprove, Permissions.DashboardView, Permissions.AuditView }),
            (RoleType.Finance, "Finance", new[] { Permissions.RequestView, Permissions.FinanceProcess, Permissions.DashboardView, Permissions.AuditView }),
            (RoleType.Admin, "Admin", new[] { Permissions.RequestCreate, Permissions.RequestView, Permissions.RequestApprove, Permissions.FinanceProcess, Permissions.DashboardView, Permissions.AuditView })
        };

        foreach (var (type, name, perms) in roleMap)
        {
            var role = new Role { Type = type, Name = name };
            foreach (var p in perms) role.Permissions.Add(new RolePermission { PermissionKey = p });
            _db.Roles.Add(role);
        }

        await _db.SaveChangesAsync(ct);
    }

    private async Task SeedDepartmentsAndUsersAsync(CancellationToken ct)
    {
        //Check if exist not insert again. and run _db.SaveChangesAsync for each data because I want to get Id back
        if (await _db.Employees.AnyAsync(ct)) return;

        var roles = await _db.Roles.ToDictionaryAsync(r => r.Type, ct);
        var now = _clock.UtcNow;

        var finance = new Department { Name = "Finance", Code = "FIN" };
        var engineering = new Department { Name = "Engineering", Code = "ENG" };
        _db.Departments.AddRange(finance, engineering);
        await _db.SaveChangesAsync(ct);

        var cfo = NewEmployee("E0001", "Somchai CFO", "cfo@erawflow.local", "P@ssw0rd!", finance.Id, null, now);
        var headEng = NewEmployee("E0002", "Anong Head", "head.eng@erawflow.local", "P@ssw0rd!", engineering.Id, null, now);
        var managerEng = NewEmployee("E0003", "Manop Manager", "manager.eng@erawflow.local", "P@ssw0rd!", engineering.Id, null, now);
        var financeStaff = NewEmployee("E0004", "Pranee Finance", "finance@erawflow.local", "P@ssw0rd!", finance.Id, null, now);
        var dev1 = NewEmployee("E0005", "Niran Developer", "dev1@erawflow.local", "P@ssw0rd!", engineering.Id, null, now);
        var dev2 = NewEmployee("E0006", "Suda Developer", "dev2@erawflow.local", "P@ssw0rd!", engineering.Id, null, now);

        _db.Employees.AddRange(cfo, headEng, managerEng, financeStaff, dev1, dev2);
        await _db.SaveChangesAsync(ct);

        managerEng.LineManagerId = headEng.Id;
        headEng.LineManagerId = cfo.Id;
        dev1.LineManagerId = managerEng.Id;
        dev2.LineManagerId = managerEng.Id;
        financeStaff.LineManagerId = cfo.Id;
        engineering.DepartmentHeadId = headEng.Id;
        finance.DepartmentHeadId = cfo.Id;
        await _db.SaveChangesAsync(ct);

        AddRole(cfo, roles[RoleType.Executive]);
        AddRole(cfo, roles[RoleType.Admin]);
        AddRole(headEng, roles[RoleType.DepartmentHead]);
        AddRole(managerEng, roles[RoleType.LineManager]);
        AddRole(financeStaff, roles[RoleType.Finance]);
        AddRole(dev1, roles[RoleType.Employee]);
        AddRole(dev2, roles[RoleType.Employee]);

        await _db.SaveChangesAsync(ct);
    }

    private Employee NewEmployee(string code, string name, string email, string password, int departmentId, int? managerId, DateTime now) => new()
    {
        EmployeeCode = code,
        FullName = name,
        Email = email,
        PasswordHash = _identity.HashPassword(password),
        DepartmentId = departmentId,
        LineManagerId = managerId,
        IsActive = true,
        CreatedAtUtc = now
    };

    private void AddRole(Employee e, Role r) => _db.EmployeeRoles.Add(new EmployeeRole { EmployeeId = e.Id, RoleId = r.Id });

    private async Task SeedApprovalRulesAsync(CancellationToken ct)
    {
        //Check if exist not insert again.
        if (await _db.ApprovalRules.AnyAsync(ct)) return;

        _db.ApprovalRules.AddRange(
            new ApprovalRule { MinAmountInclusive = 0.01m, MaxAmountInclusive = ApprovalLimits.ManagerOnlyLimit, RequiredRole = RoleType.LineManager, StepOrder = 1, Description = "Line Manager only", IsActive = true },
            new ApprovalRule { MinAmountInclusive = ApprovalLimits.ManagerOnlyLimit + 0.01m, MaxAmountInclusive = ApprovalLimits.DepartmentHeadLimit, RequiredRole = RoleType.DepartmentHead, StepOrder = 2, Description = "Department Head", IsActive = true },
            new ApprovalRule { MinAmountInclusive = ApprovalLimits.DepartmentHeadLimit + 0.01m, MaxAmountInclusive = ApprovalLimits.MaxAmount, RequiredRole = RoleType.Executive, StepOrder = 3, Description = "Executive / CFO", IsActive = true }
        );
    }
}
