namespace ArtGallery.Api.Entities;

public class ImageComment
{
    public int Id { get; set; }

    public int ImageId { get; set; }

    public int UserId { get; set; }

    public string Content { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public Image Image { get; set; } = null!;

    public User User { get; set; } = null!;
}
