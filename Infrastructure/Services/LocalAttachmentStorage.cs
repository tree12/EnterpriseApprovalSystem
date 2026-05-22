using ERAWFlow.Application.Common.Interfaces;
using Microsoft.Extensions.Options;

namespace ERAWFlow.Infrastructure.Services;

public sealed class AttachmentStorageOptions
{
    public const string SectionName = "AttachmentStorage";
    public string RootPath { get; set; } = "Attachments";
}

public sealed class LocalAttachmentStorage : IAttachmentStorage
{
    private readonly string _rootPath;

    public LocalAttachmentStorage(IOptions<AttachmentStorageOptions> options)
    {
        _rootPath = Path.GetFullPath(options.Value.RootPath);
        Directory.CreateDirectory(_rootPath);
    }

    public async Task<string> SaveAsync(string originalFileName, Stream content, CancellationToken cancellationToken)
    {
        var safeName = Path.GetFileName(originalFileName);
        var unique = $"{Guid.NewGuid():N}_{safeName}";
        var fullPath = Path.Combine(_rootPath, unique);

        await using var output = File.Create(fullPath);
        await content.CopyToAsync(output, cancellationToken);
        return unique;
    }

    public Task<(Stream Content, string ContentType)?> OpenReadAsync(string storagePath, CancellationToken cancellationToken)
    {
        var fullPath = Path.Combine(_rootPath, storagePath);
        if (!File.Exists(fullPath))
            return Task.FromResult<(Stream, string)?>(null);

        Stream stream = File.OpenRead(fullPath);
        var contentType = Path.GetExtension(storagePath).ToLowerInvariant() switch
        {
            ".pdf" => "application/pdf",
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            _ => "application/octet-stream"
        };
        return Task.FromResult<(Stream, string)?>((stream, contentType));
    }
}
