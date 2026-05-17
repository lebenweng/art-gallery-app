namespace ArtGallery.Api.Dtos.Auth;

public class AuthUserDto
{
    public int Id { get; init; }

    public string UserName { get; init; } = string.Empty;

    public string Email { get; init; } = string.Empty;
}
