using ERAWFlow.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERAWFlow.Infrastructure.Persistence.Configurations;

public sealed class DepartmentConfiguration : IEntityTypeConfiguration<Department>
{
    public void Configure(EntityTypeBuilder<Department> builder)
    {
        builder.ToTable("Departments");
        builder.HasKey(d => d.Id);
        builder.Property(d => d.Name).IsRequired().HasMaxLength(100);
        builder.Property(d => d.Code).IsRequired().HasMaxLength(32);
        builder.HasIndex(d => d.Code).IsUnique();

        builder.HasOne(d => d.DepartmentHead)
            .WithMany()
            .HasForeignKey(d => d.DepartmentHeadId)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
