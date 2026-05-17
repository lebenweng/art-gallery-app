namespace ArtGallery.Api.Dtos.Auth;

public class LoginResponseDto
{
    public string Token { get; init; } = string.Empty;

    public AuthUserDto User { get; init; } = new();
}
