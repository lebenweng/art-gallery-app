using System.ComponentModel.DataAnnotations;

namespace ArtGallery.Api.Dtos.Images;

public class CreateImageRequestDto
{
    [Required]
    [StringLength(160)]
    public string Title { get; init; } = string.Empty;

    [StringLength(1000)]
    public string? Prompt { get; init; }

    [StringLength(1000)]
    public string? Description { get; init; }

    [StringLength(300)]
    public string? Tags { get; init; }

    [Required]
    public IFormFile ImageFile { get; init; } = null!;
}
