using ArtGallery.Api.Data;
using ArtGallery.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ArtGallery.Api.Services.Seeding;

public interface IDemoDataSeeder
{
    Task SeedAsync(CancellationToken cancellationToken = default);
}

public class DemoDataSeeder(
    AppDbContext dbContext,
    IPasswordHasher<User> passwordHasher) : IDemoDataSeeder
{
    private static readonly DemoUserSeed[] DemoUsers =
    [
        new("demo_user", "demo@example.com", "Password123!", new DateTime(2026, 5, 1, 8, 0, 0, DateTimeKind.Utc)),
        new("alice", "alice@example.com", "Password123!", new DateTime(2026, 5, 2, 8, 0, 0, DateTimeKind.Utc)),
        new("bob", "bob@example.com", "Password123!", new DateTime(2026, 5, 3, 8, 0, 0, DateTimeKind.Utc)),
    ];

    private static readonly DemoImageSeed[] DemoImages =
    [
        new(
            "Neon Samurai",
            "A cyberpunk samurai standing under rainy neon signs",
            "Futuristic samurai portrait in a Tokyo alley.",
            "cyberpunk,portrait,city",
            "https://picsum.photos/seed/neon-samurai/1200/800",
            "demo@example.com",
            new DateTime(2026, 5, 15, 9, 30, 0, DateTimeKind.Utc),
            false),
        new(
            "Crystal Mountains",
            "Fantasy mountains made of crystal at sunrise",
            "Sharp crystal peaks reflecting golden light.",
            "fantasy,landscape,crystal",
            "https://picsum.photos/seed/crystal-mountains/1200/800",
            "alice@example.com",
            new DateTime(2026, 5, 15, 9, 10, 0, DateTimeKind.Utc),
            false),
        new(
            "Robot Gardener",
            "Friendly robot watering plants in a greenhouse",
            "A warm and optimistic AI scene.",
            "robot,nature,greenhouse",
            "https://picsum.photos/seed/robot-gardener/1200/800",
            "bob@example.com",
            new DateTime(2026, 5, 15, 8, 50, 0, DateTimeKind.Utc),
            false),
        new(
            "Ocean Library",
            "Ancient library beneath the sea with floating books",
            "Dreamlike underwater architecture.",
            "fantasy,ocean,abstract",
            "https://picsum.photos/seed/ocean-library/1200/800",
            "alice@example.com",
            new DateTime(2026, 5, 14, 18, 40, 0, DateTimeKind.Utc),
            false),
        new(
            "Mars Street Market",
            "Open-air market on Mars colony at dusk",
            "Sci-fi city life on the red planet.",
            "city,scifi,market",
            "https://picsum.photos/seed/mars-market/1200/800",
            "demo@example.com",
            new DateTime(2026, 5, 14, 17, 20, 0, DateTimeKind.Utc),
            false),
        new(
            "Forest Spirit",
            "Luminous spirit emerging from foggy woods",
            "Moody fantasy artwork with mist and light.",
            "nature,fantasy,forest",
            "https://picsum.photos/seed/forest-spirit/1200/800",
            "bob@example.com",
            new DateTime(2026, 5, 14, 16, 0, 0, DateTimeKind.Utc),
            false),
        new(
            "Clockwork City",
            "Steampunk city with giant mechanical gears",
            "Brass towers, pipes, and moving engines.",
            "city,steampunk,mechanical",
            "https://picsum.photos/seed/clockwork-city/1200/800",
            "alice@example.com",
            new DateTime(2026, 5, 14, 14, 35, 0, DateTimeKind.Utc),
            false),
        new(
            "Sky Whales",
            "Massive whales flying above floating islands",
            "Whimsical sky creatures and soft clouds.",
            "fantasy,landscape,sky",
            "https://picsum.photos/seed/sky-whales/1200/800",
            "demo@example.com",
            new DateTime(2026, 5, 14, 13, 10, 0, DateTimeKind.Utc),
            false),
        new(
            "Midnight Alley Portrait",
            "Close-up portrait in a cyberpunk alley with neon reflections",
            "Character portrait with cinematic rain and glow.",
            "portrait,cyberpunk,city",
            "https://picsum.photos/seed/midnight-alley-portrait/1200/800",
            "alice@example.com",
            new DateTime(2026, 5, 14, 12, 45, 0, DateTimeKind.Utc),
            false),
        new(
            "Sakura Metro Dawn",
            "Tokyo metro line passing blooming cherry trees at sunrise",
            "Urban transport scene mixed with spring nature.",
            "city,nature,landscape",
            "https://picsum.photos/seed/sakura-metro-dawn/1200/800",
            "demo@example.com",
            new DateTime(2026, 5, 14, 11, 30, 0, DateTimeKind.Utc),
            false),
        new(
            "Geometric Echoes",
            "Abstract composition of floating geometric glass shapes",
            "Clean abstract scene with vivid gradient light.",
            "abstract,geometric,color",
            "https://picsum.photos/seed/geometric-echoes/1200/800",
            "bob@example.com",
            new DateTime(2026, 5, 13, 19, 15, 0, DateTimeKind.Utc),
            false),
        new(
            "Desert Caravan Lights",
            "Caravan crossing golden dunes under lantern light",
            "Warm fantasy landscape with motion and depth.",
            "landscape,fantasy,desert",
            "https://picsum.photos/seed/desert-caravan-lights/1200/800",
            "alice@example.com",
            new DateTime(2026, 5, 13, 17, 5, 0, DateTimeKind.Utc),
            false),
        new(
            "Bioluminescent Lagoon",
            "Night lagoon glowing with bioluminescent algae",
            "Nature-focused shoreline scene with blue shimmer.",
            "nature,landscape,water",
            "https://picsum.photos/seed/bioluminescent-lagoon/1200/800",
            "bob@example.com",
            new DateTime(2026, 5, 13, 14, 20, 0, DateTimeKind.Utc),
            false),
        new(
            "Android Violinist",
            "Elegant humanoid robot playing violin on stage",
            "Portrait-style robot character with dramatic spotlight.",
            "robot,portrait,music",
            "https://picsum.photos/seed/android-violinist/1200/800",
            "demo@example.com",
            new DateTime(2026, 5, 13, 11, 40, 0, DateTimeKind.Utc),
            false),
        new(
            "Paper City Collage",
            "Layered paper-cut skyline in bold abstract colors",
            "Mixed-media abstract city concept art.",
            "abstract,city,collage",
            "https://picsum.photos/seed/paper-city-collage/1200/800",
            "alice@example.com",
            new DateTime(2026, 5, 12, 15, 0, 0, DateTimeKind.Utc),
            false),
        new(
            "Hidden Sunset Draft",
            "Draft image that should be hidden",
            "Soft-deleted demo record for filter verification.",
            "landscape,draft,deleted",
            "https://picsum.photos/seed/hidden-sunset/1200/800",
            "demo@example.com",
            new DateTime(2026, 5, 12, 10, 0, 0, DateTimeKind.Utc),
            true),
    ];

    private static readonly DemoLikeSeed[] DemoLikes =
    [
        new("Neon Samurai", "alice@example.com", new DateTime(2026, 5, 15, 9, 45, 0, DateTimeKind.Utc), false),
        new("Neon Samurai", "bob@example.com", new DateTime(2026, 5, 15, 9, 48, 0, DateTimeKind.Utc), false),
        new("Crystal Mountains", "demo@example.com", new DateTime(2026, 5, 15, 9, 20, 0, DateTimeKind.Utc), false),
        new("Crystal Mountains", "bob@example.com", new DateTime(2026, 5, 15, 9, 25, 0, DateTimeKind.Utc), false),
        new("Robot Gardener", "alice@example.com", new DateTime(2026, 5, 15, 9, 5, 0, DateTimeKind.Utc), false),
        new("Ocean Library", "demo@example.com", new DateTime(2026, 5, 14, 19, 0, 0, DateTimeKind.Utc), true),
        new("Ocean Library", "bob@example.com", new DateTime(2026, 5, 14, 19, 5, 0, DateTimeKind.Utc), false),
        new("Mars Street Market", "alice@example.com", new DateTime(2026, 5, 14, 17, 40, 0, DateTimeKind.Utc), false),
        new("Forest Spirit", "demo@example.com", new DateTime(2026, 5, 14, 16, 15, 0, DateTimeKind.Utc), false),
        new("Clockwork City", "bob@example.com", new DateTime(2026, 5, 14, 15, 0, 0, DateTimeKind.Utc), false),
        new("Sky Whales", "alice@example.com", new DateTime(2026, 5, 14, 13, 30, 0, DateTimeKind.Utc), false),
        new("Sky Whales", "demo@example.com", new DateTime(2026, 5, 14, 13, 35, 0, DateTimeKind.Utc), false),
        new("Midnight Alley Portrait", "bob@example.com", new DateTime(2026, 5, 14, 12, 55, 0, DateTimeKind.Utc), false),
        new("Sakura Metro Dawn", "alice@example.com", new DateTime(2026, 5, 14, 11, 45, 0, DateTimeKind.Utc), false),
        new("Geometric Echoes", "demo@example.com", new DateTime(2026, 5, 13, 19, 25, 0, DateTimeKind.Utc), false),
        new("Desert Caravan Lights", "bob@example.com", new DateTime(2026, 5, 13, 17, 20, 0, DateTimeKind.Utc), false),
        new("Bioluminescent Lagoon", "alice@example.com", new DateTime(2026, 5, 13, 14, 35, 0, DateTimeKind.Utc), false),
        new("Android Violinist", "demo@example.com", new DateTime(2026, 5, 13, 11, 55, 0, DateTimeKind.Utc), false),
        new("Paper City Collage", "bob@example.com", new DateTime(2026, 5, 12, 15, 10, 0, DateTimeKind.Utc), false),
        new("Hidden Sunset Draft", "alice@example.com", new DateTime(2026, 5, 12, 10, 20, 0, DateTimeKind.Utc), true),
    ];

    private static readonly DemoCommentSeed[] DemoComments =
    [
        new("Neon Samurai", "alice@example.com", "Amazing atmosphere!", new DateTime(2026, 5, 15, 9, 50, 0, DateTimeKind.Utc), false),
        new("Neon Samurai", "bob@example.com", "The lighting is great.", new DateTime(2026, 5, 15, 9, 55, 0, DateTimeKind.Utc), false),
        new("Crystal Mountains", "demo@example.com", "Love the color tones.", new DateTime(2026, 5, 15, 9, 30, 0, DateTimeKind.Utc), false),
        new("Robot Gardener", "bob@example.com", "Wholesome concept.", new DateTime(2026, 5, 15, 9, 15, 0, DateTimeKind.Utc), false),
        new("Ocean Library", "bob@example.com", "This one feels magical.", new DateTime(2026, 5, 14, 19, 15, 0, DateTimeKind.Utc), false),
        new("Ocean Library", "alice@example.com", "Old draft comment", new DateTime(2026, 5, 14, 19, 25, 0, DateTimeKind.Utc), true),
        new("Mars Street Market", "alice@example.com", "Looks like a real colony bazaar.", new DateTime(2026, 5, 14, 17, 55, 0, DateTimeKind.Utc), false),
        new("Forest Spirit", "demo@example.com", "Mood is perfect.", new DateTime(2026, 5, 14, 16, 25, 0, DateTimeKind.Utc), false),
        new("Clockwork City", "bob@example.com", "Great depth and details.", new DateTime(2026, 5, 14, 15, 10, 0, DateTimeKind.Utc), false),
        new("Sky Whales", "alice@example.com", "Dreamy and peaceful.", new DateTime(2026, 5, 14, 13, 45, 0, DateTimeKind.Utc), false),
        new("Midnight Alley Portrait", "demo@example.com", "Strong portrait style.", new DateTime(2026, 5, 14, 13, 5, 0, DateTimeKind.Utc), false),
        new("Geometric Echoes", "bob@example.com", "Love the abstract balance.", new DateTime(2026, 5, 13, 19, 35, 0, DateTimeKind.Utc), false),
        new("Desert Caravan Lights", "alice@example.com", "Fantastic warm palette.", new DateTime(2026, 5, 13, 17, 30, 0, DateTimeKind.Utc), false),
        new("Bioluminescent Lagoon", "demo@example.com", "Nature colors pop!", new DateTime(2026, 5, 13, 14, 45, 0, DateTimeKind.Utc), false),
        new("Paper City Collage", "alice@example.com", "Creative collage textures.", new DateTime(2026, 5, 12, 15, 20, 0, DateTimeKind.Utc), false),
        new("Hidden Sunset Draft", "bob@example.com", "Hidden comment seed.", new DateTime(2026, 5, 12, 10, 30, 0, DateTimeKind.Utc), true),
    ];

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        var userIdsByEmail = await SeedUsersAsync(cancellationToken);
        var imageIdsByTitle = await SeedImagesAsync(userIdsByEmail, cancellationToken);
        await SeedLikesAsync(userIdsByEmail, imageIdsByTitle, cancellationToken);
        await SeedCommentsAsync(userIdsByEmail, imageIdsByTitle, cancellationToken);
    }

    private async Task<Dictionary<string, int>> SeedUsersAsync(CancellationToken cancellationToken)
    {
        var demoEmails = DemoUsers.Select(x => x.Email).ToArray();
        var existingEmails = await dbContext.Users
            .Where(x => demoEmails.Contains(x.Email))
            .Select(x => x.Email)
            .ToListAsync(cancellationToken);
        var existingEmailSet = existingEmails.ToHashSet();

        var usersToAdd = new List<User>();

        foreach (var seed in DemoUsers)
        {
            if (existingEmailSet.Contains(seed.Email))
            {
                continue;
            }

            var user = new User
            {
                UserName = seed.UserName,
                Email = seed.Email,
                CreatedAt = seed.CreatedAt,
                IsDeleted = false,
            };

            user.PasswordHash = passwordHasher.HashPassword(user, seed.Password);
            usersToAdd.Add(user);
        }

        if (usersToAdd.Count > 0)
        {
            dbContext.Users.AddRange(usersToAdd);
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        return await dbContext.Users
            .Where(x => demoEmails.Contains(x.Email))
            .ToDictionaryAsync(x => x.Email, x => x.Id, cancellationToken);
    }

    private async Task<Dictionary<string, int>> SeedImagesAsync(
        IReadOnlyDictionary<string, int> userIdsByEmail,
        CancellationToken cancellationToken)
    {
        var demoTitles = DemoImages.Select(x => x.Title).ToArray();
        var existingTitles = await dbContext.Images
            .Where(x => demoTitles.Contains(x.Title))
            .Select(x => x.Title)
            .ToListAsync(cancellationToken);
        var existingTitleSet = existingTitles.ToHashSet();

        var imagesToAdd = new List<Image>();

        foreach (var seed in DemoImages)
        {
            if (existingTitleSet.Contains(seed.Title))
            {
                continue;
            }

            if (!userIdsByEmail.TryGetValue(seed.UploaderEmail, out var uploaderId))
            {
                continue;
            }

            imagesToAdd.Add(new Image
            {
                Title = seed.Title,
                Prompt = seed.Prompt,
                Description = seed.Description,
                Tags = seed.Tags,
                ImageUrl = seed.ImageUrl,
                UploaderId = uploaderId,
                CreatedAt = seed.CreatedAt,
                IsDeleted = seed.IsDeleted,
                DeletedAt = seed.IsDeleted ? seed.CreatedAt.AddHours(2) : null,
            });
        }

        if (imagesToAdd.Count > 0)
        {
            dbContext.Images.AddRange(imagesToAdd);
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        return await dbContext.Images
            .Where(x => demoTitles.Contains(x.Title))
            .ToDictionaryAsync(x => x.Title, x => x.Id, cancellationToken);
    }

    private async Task SeedLikesAsync(
        IReadOnlyDictionary<string, int> userIdsByEmail,
        IReadOnlyDictionary<string, int> imageIdsByTitle,
        CancellationToken cancellationToken)
    {
        var desiredPairs = DemoLikes
            .Where(x => imageIdsByTitle.ContainsKey(x.ImageTitle) && userIdsByEmail.ContainsKey(x.UserEmail))
            .Select(x => (ImageId: imageIdsByTitle[x.ImageTitle], UserId: userIdsByEmail[x.UserEmail]))
            .ToArray();

        if (desiredPairs.Length == 0)
        {
            return;
        }

        var imageIds = desiredPairs.Select(x => x.ImageId).Distinct().ToArray();
        var userIds = desiredPairs.Select(x => x.UserId).Distinct().ToArray();

        var existingLikeKeys = await dbContext.ImageLikes
            .Where(x => imageIds.Contains(x.ImageId) && userIds.Contains(x.UserId))
            .Select(x => $"{x.ImageId}:{x.UserId}")
            .ToListAsync(cancellationToken);
        var existingLikeKeySet = existingLikeKeys.ToHashSet();

        var likesToAdd = new List<ImageLike>();

        foreach (var seed in DemoLikes)
        {
            if (!imageIdsByTitle.TryGetValue(seed.ImageTitle, out var imageId) ||
                !userIdsByEmail.TryGetValue(seed.UserEmail, out var userId))
            {
                continue;
            }

            var key = $"{imageId}:{userId}";
            if (existingLikeKeySet.Contains(key))
            {
                continue;
            }

            likesToAdd.Add(new ImageLike
            {
                ImageId = imageId,
                UserId = userId,
                CreatedAt = seed.CreatedAt,
                IsDeleted = seed.IsDeleted,
            });
        }

        if (likesToAdd.Count > 0)
        {
            dbContext.ImageLikes.AddRange(likesToAdd);
            await dbContext.SaveChangesAsync(cancellationToken);
        }
    }

    private async Task SeedCommentsAsync(
        IReadOnlyDictionary<string, int> userIdsByEmail,
        IReadOnlyDictionary<string, int> imageIdsByTitle,
        CancellationToken cancellationToken)
    {
        var desiredTriples = DemoComments
            .Where(x => imageIdsByTitle.ContainsKey(x.ImageTitle) && userIdsByEmail.ContainsKey(x.UserEmail))
            .Select(x => (ImageId: imageIdsByTitle[x.ImageTitle], UserId: userIdsByEmail[x.UserEmail], x.Content))
            .ToArray();

        if (desiredTriples.Length == 0)
        {
            return;
        }

        var imageIds = desiredTriples.Select(x => x.ImageId).Distinct().ToArray();
        var userIds = desiredTriples.Select(x => x.UserId).Distinct().ToArray();

        var existingCommentKeys = await dbContext.ImageComments
            .Where(x => imageIds.Contains(x.ImageId) && userIds.Contains(x.UserId))
            .Select(x => $"{x.ImageId}:{x.UserId}:{x.Content}")
            .ToListAsync(cancellationToken);
        var existingCommentKeySet = existingCommentKeys.ToHashSet();

        var commentsToAdd = new List<ImageComment>();

        foreach (var seed in DemoComments)
        {
            if (!imageIdsByTitle.TryGetValue(seed.ImageTitle, out var imageId) ||
                !userIdsByEmail.TryGetValue(seed.UserEmail, out var userId))
            {
                continue;
            }

            var key = $"{imageId}:{userId}:{seed.Content}";
            if (existingCommentKeySet.Contains(key))
            {
                continue;
            }

            commentsToAdd.Add(new ImageComment
            {
                ImageId = imageId,
                UserId = userId,
                Content = seed.Content,
                CreatedAt = seed.CreatedAt,
                IsDeleted = seed.IsDeleted,
                DeletedAt = seed.IsDeleted ? seed.CreatedAt.AddMinutes(30) : null,
            });
        }

        if (commentsToAdd.Count > 0)
        {
            dbContext.ImageComments.AddRange(commentsToAdd);
            await dbContext.SaveChangesAsync(cancellationToken);
        }
    }

    private sealed record DemoUserSeed(
        string UserName,
        string Email,
        string Password,
        DateTime CreatedAt);

    private sealed record DemoImageSeed(
        string Title,
        string Prompt,
        string Description,
        string Tags,
        string ImageUrl,
        string UploaderEmail,
        DateTime CreatedAt,
        bool IsDeleted);

    private sealed record DemoLikeSeed(
        string ImageTitle,
        string UserEmail,
        DateTime CreatedAt,
        bool IsDeleted);

    private sealed record DemoCommentSeed(
        string ImageTitle,
        string UserEmail,
        string Content,
        DateTime CreatedAt,
        bool IsDeleted);
}
