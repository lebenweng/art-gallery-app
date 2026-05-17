namespace ArtGallery.Api.Entities;

public class ImageLike
{
    public int Id { get; set; }

    public int ImageId { get; set; }

    public int UserId { get; set; }

    public DateTime CreatedAt { get; set; }

    public bool IsDeleted { get; set; }

    public Image Image { get; set; } = null!;

    public User User { get; set; } = null!;
}
