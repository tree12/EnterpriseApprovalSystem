using ERAWFlow.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERAWFlow.Infrastructure.Persistence.Configurations;

public sealed class ApprovalRequestConfiguration : IEntityTypeConfiguration<ApprovalRequest>
{
    public void Configure(EntityTypeBuilder<ApprovalRequest> builder)
    {
        builder.ToTable("ApprovalRequests");
        builder.HasKey(r => r.Id);

        builder.Property(r => r.RequestNumber).IsRequired().HasMaxLength(64);
        builder.HasIndex(r => r.RequestNumber).IsUnique();

        builder.Property(r => r.Title).IsRequired().HasMaxLength(200);
        builder.Property(r => r.Justification).IsRequired().HasMaxLength(2000);
        builder.Property(r => r.Amount).HasColumnType("decimal(18,2)");
        builder.Property(r => r.Status).HasConversion<int>();
        builder.Property(r => r.Type).HasConversion<int>();
        builder.Property(r => r.RejectionReason).HasMaxLength(1000);

        builder.HasOne(r => r.RequestedBy)
            .WithMany()
            .HasForeignKey(r => r.RequestedById)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(r => r.Department)
            .WithMany()
            .HasForeignKey(r => r.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(r => r.Steps)
            .WithOne(s => s.ApprovalRequest)
            .HasForeignKey(s => s.ApprovalRequestId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(r => r.Attachments)
            .WithOne(a => a.ApprovalRequest)
            .HasForeignKey(a => a.ApprovalRequestId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(r => r.Status);
        builder.HasIndex(r => new { r.DepartmentId, r.Status });
        builder.HasIndex(r => r.FinalizedAtUtc);
    }
}
