using System.ComponentModel.DataAnnotations;

namespace ArtGallery.Api.Dtos.Images;

public class CreateImageCommentRequestDto
{
    [Required]
    [StringLength(1000)]
    public string Content { get; init; } = string.Empty;
}
