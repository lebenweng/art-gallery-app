using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace ArtGallery.Api.Services.Storage;

public class BlobStorageService(IConfiguration configuration) : IBlobStorageService
{
    private readonly string? _connectionString = configuration["AzureBlobStorage:ConnectionString"];
    private readonly string? _containerName = configuration["AzureBlobStorage:ContainerName"];

    public async Task<string> UploadImageAsync(IFormFile imageFile, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(_connectionString))
        {
            throw new InvalidOperationException("Missing required configuration value: 'AzureBlobStorage:ConnectionString'.");
        }

        if (string.IsNullOrWhiteSpace(_containerName))
        {
            throw new InvalidOperationException("Missing required configuration value: 'AzureBlobStorage:ContainerName'.");
        }

        var blobServiceClient = new BlobServiceClient(_connectionString);
        var containerClient = blobServiceClient.GetBlobContainerClient(_containerName);
        await containerClient.CreateIfNotExistsAsync(PublicAccessType.Blob, cancellationToken: cancellationToken);

        var blobName = $"{DateTime.UtcNow:yyyyMMddHHmmssfff}-{Guid.NewGuid():N}{Path.GetExtension(imageFile.FileName)}";
        var blobClient = containerClient.GetBlobClient(blobName);

        await using var stream = imageFile.OpenReadStream();
        await blobClient.UploadAsync(
            stream,
            new BlobUploadOptions
            {
                HttpHeaders = new BlobHttpHeaders
                {
                    ContentType = string.IsNullOrWhiteSpace(imageFile.ContentType)
                        ? "application/octet-stream"
                        : imageFile.ContentType,
                },
            },
            cancellationToken);

        return blobClient.Uri.ToString();
    }
}
