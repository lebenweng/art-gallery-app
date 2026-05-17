namespace ArtGallery.Api.Dtos.Images;

public class ImageListItemDto
{
    public int Id { get; init; }

    public string Title { get; init; } = string.Empty;

    public string? Description { get; init; }

    public string? Tags { get; init; }

    public string ImageUrl { get; init; } = string.Empty;

    public string UploaderName { get; init; } = string.Empty;

    public DateTime CreatedAt { get; init; }

    public int LikeCount { get; init; }

    public int CommentCount { get; init; }
}
