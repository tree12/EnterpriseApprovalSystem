using ERAWFlow.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERAWFlow.Infrastructure.Persistence.Configurations;

public sealed class ApprovalStepConfiguration : IEntityTypeConfiguration<ApprovalStep>
{
    public void Configure(EntityTypeBuilder<ApprovalStep> builder)
    {
        builder.ToTable("ApprovalSteps");
        builder.HasKey(s => s.Id);
        builder.Property(s => s.RequiredRole).HasConversion<int>();
        builder.Property(s => s.Comment).HasMaxLength(1000);

        builder.HasOne(s => s.Approver)
            .WithMany()
            .HasForeignKey(s => s.ApproverId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(s => new { s.ApprovalRequestId, s.StepOrder }).IsUnique();
        builder.HasIndex(s => new { s.ApproverId, s.IsCompleted });
    }
}

public sealed class ApprovalRuleConfiguration : IEntityTypeConfiguration<ApprovalRule>
{
    public void Configure(EntityTypeBuilder<ApprovalRule> builder)
    {
        builder.ToTable("ApprovalRules");
        builder.HasKey(r => r.Id);
        builder.Property(r => r.MinAmountInclusive).HasColumnType("decimal(18,2)");
        builder.Property(r => r.MaxAmountInclusive).HasColumnType("decimal(18,2)");
        builder.Property(r => r.RequiredRole).HasConversion<int>();
        builder.Property(r => r.Description).HasMaxLength(200);
    }
}
