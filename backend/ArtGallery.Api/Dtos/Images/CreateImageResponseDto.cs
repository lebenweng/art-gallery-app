namespace ArtGallery.Api.Dtos.Images;

public class CreateImageResponseDto
{
    public int Id { get; init; }

    public string Title { get; init; } = string.Empty;

    public string ImageUrl { get; init; } = string.Empty;
}
