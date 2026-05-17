using ArtGallery.Api.Entities;

namespace ArtGallery.Api.Services.Auth;

public interface IJwtTokenService
{
    string GenerateToken(User user);
}
