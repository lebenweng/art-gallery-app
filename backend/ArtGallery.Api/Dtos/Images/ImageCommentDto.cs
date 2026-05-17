namespace ArtGallery.Api.Dtos.Images;

public class ImageCommentDto
{
    public int Id { get; init; }

    public string Content { get; init; } = string.Empty;

    public string UserName { get; init; } = string.Empty;

    public DateTime CreatedAt { get; init; }
}
