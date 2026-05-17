using System.ComponentModel.DataAnnotations;

namespace ArtGallery.Api.Dtos.Auth;

public class RegisterRequestDto
{
    [Required]
    [StringLength(80, MinimumLength = 3)]
    public string UserName { get; init; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(160)]
    public string Email { get; init; } = string.Empty;

    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string Password { get; init; } = string.Empty;
}
