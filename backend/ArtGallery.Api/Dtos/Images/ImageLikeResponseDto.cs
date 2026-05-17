namespace ArtGallery.Api.Dtos.Images;

public class ImageLikeResponseDto
{
    public int ImageId { get; init; }

    public bool Liked { get; init; }

    public int LikeCount { get; init; }
}
