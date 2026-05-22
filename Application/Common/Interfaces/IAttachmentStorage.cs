namespace ERAWFlow.Application.Common.Interfaces;

public interface IAttachmentStorage
{
    Task<string> SaveAsync(string originalFileName, Stream content, CancellationToken cancellationToken);
    Task<(Stream Content, string ContentType)?> OpenReadAsync(string storagePath, CancellationToken cancellationToken);
}
