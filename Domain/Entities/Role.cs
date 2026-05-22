using ERAWFlow.Domain.Enums;

namespace ERAWFlow.Domain.Entities;

public class Role
{
    public int Id { get; set; }
    public RoleType Type { get; set; }
    public string Name { get; set; } = string.Empty;

    public ICollection<RolePermission> Permissions { get; set; } = new List<RolePermission>();
    public ICollection<EmployeeRole> EmployeeRoles { get; set; } = new List<EmployeeRole>();
}
