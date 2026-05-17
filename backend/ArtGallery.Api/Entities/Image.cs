namespace ArtGallery.Api.Entities;

public class Image
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Prompt { get; set; }

    public string? Description { get; set; }

    public string? Tags { get; set; }

    public string ImageUrl { get; set; } = string.Empty;

    public int UploaderId { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public User Uploader { get; set; } = null!;

    public ICollection<ImageLike> ImageLikes { get; set; } = new List<ImageLike>();

    public ICollection<ImageComment> ImageComments { get; set; } = new List<ImageComment>();
}
