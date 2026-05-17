namespace ArtGallery.Api.Entities;

public class User
{
    public int Id { get; set; }

    public string UserName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }

    public bool IsDeleted { get; set; }

    public ICollection<Image> Images { get; set; } = new List<Image>();

    public ICollection<ImageLike> ImageLikes { get; set; } = new List<ImageLike>();

    public ICollection<ImageComment> ImageComments { get; set; } = new List<ImageComment>();
}
