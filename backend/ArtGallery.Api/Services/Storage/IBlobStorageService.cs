namespace ArtGallery.Api.Services.Storage;

public interface IBlobStorageService
{
    Task<string> UploadImageAsync(IFormFile imageFile, CancellationToken cancellationToken = default);
}
