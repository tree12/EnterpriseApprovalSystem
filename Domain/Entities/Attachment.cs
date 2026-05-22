namespace ERAWFlow.Domain.Entities;

public class Attachment
{
    public int Id { get; set; }
    public int ApprovalRequestId { get; set; }
    public ApprovalRequest ApprovalRequest { get; set; } = null!;

    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string StoragePath { get; set; } = string.Empty;

    public int UploadedById { get; set; }
    public Employee UploadedBy { get; set; } = null!;
    public DateTime UploadedAtUtc { get; set; }
}
