using System.ComponentModel.DataAnnotations;

namespace ArtGallery.Api.Dtos.Auth;

public class LoginRequestDto
{
    [Required]
    [EmailAddress]
    [StringLength(160)]
    public string Email { get; init; } = string.Empty;

    [Required]
    [StringLength(128)]
    public string Password { get; init; } = string.Empty;
}
