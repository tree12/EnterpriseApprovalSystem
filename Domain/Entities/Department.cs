namespace ERAWFlow.Domain.Entities;

public class Department
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public int? DepartmentHeadId { get; set; }
    public Employee? DepartmentHead { get; set; }

    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
