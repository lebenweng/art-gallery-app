namespace ArtGallery.Api.Dtos.Images;

public class ImageDetailDto
{
    public int Id { get; init; }

    public string Title { get; init; } = string.Empty;

    public int UploaderId { get; init; }

    public string? Prompt { get; init; }

    public string? Description { get; init; }

    public string? Tags { get; init; }

    public string ImageUrl { get; init; } = string.Empty;

    public string UploaderName { get; init; } = string.Empty;

    public DateTime CreatedAt { get; init; }

    public int LikeCount { get; init; }

    public int CommentCount { get; init; }

    public bool LikedByCurrentUser { get; init; }

    public IReadOnlyList<ImageCommentDto> Comments { get; init; } = [];
}
