namespace ERAWFlow.Domain.Entities;

public class Employee
{
    public int Id { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public int? LineManagerId { get; set; }
    public Employee? LineManager { get; set; }
    public ICollection<Employee> DirectReports { get; set; } = new List<Employee>();

    public ICollection<EmployeeRole> EmployeeRoles { get; set; } = new List<EmployeeRole>();

    public DateTime CreatedAtUtc { get; set; }
}
