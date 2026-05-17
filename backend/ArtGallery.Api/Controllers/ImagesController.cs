using ArtGallery.Api.Data;
using ArtGallery.Api.Dtos.Images;
using ArtGallery.Api.Entities;
using ArtGallery.Api.Services.Storage;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace ArtGallery.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ImagesController(
    AppDbContext dbContext,
    IBlobStorageService blobStorageService) : ControllerBase
{
    private const int DefaultPage = 1;
    private const int DefaultPageSize = 12;
    private const int MaxPageSize = 50;

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<CreateImageResponseDto>> CreateImage(
        [FromForm] CreateImageRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var userId = GetRequiredCurrentUserId();
        var title = request.Title.Trim();

        if (string.IsNullOrWhiteSpace(title))
        {
            return BadRequest(new { message = "Title is required." });
        }

        if (request.ImageFile.Length == 0)
        {
            return BadRequest(new { message = "Image file is required." });
        }

        var imageUrl = await blobStorageService.UploadImageAsync(request.ImageFile, cancellationToken);

        var image = new Image
        {
            Title = title,
            Prompt = TrimToNull(request.Prompt),
            Description = TrimToNull(request.Description),
            Tags = TrimToNull(request.Tags),
            ImageUrl = imageUrl,
            UploaderId = userId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = null,
            IsDeleted = false,
            DeletedAt = null,
        };

        dbContext.Images.Add(image);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(
            nameof(GetImageById),
            new { id = image.Id },
            new CreateImageResponseDto
            {
                Id = image.Id,
                Title = image.Title,
                ImageUrl = image.ImageUrl,
            });
    }

    [HttpGet]
    public async Task<ActionResult<PagedResultDto<ImageListItemDto>>> GetImages(
        [FromQuery] int page = DefaultPage,
        [FromQuery] int pageSize = DefaultPageSize,
        [FromQuery] string? q = null,
        CancellationToken cancellationToken = default)
    {
        var normalizedPage = page < 1 ? DefaultPage : page;
        var normalizedPageSize = pageSize <= 0
            ? DefaultPageSize
            : Math.Min(pageSize, MaxPageSize);
        var keyword = q?.Trim();

        var query = dbContext.Images
            .AsNoTracking()
            .Where(x => !x.IsDeleted);

        if (!string.IsNullOrWhiteSpace(keyword))
        {
            query = query.Where(x =>
                x.Title.Contains(keyword) ||
                (x.Prompt != null && x.Prompt.Contains(keyword)) ||
                (x.Description != null && x.Description.Contains(keyword)) ||
                (x.Tags != null && x.Tags.Contains(keyword)));
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((normalizedPage - 1) * normalizedPageSize)
            .Take(normalizedPageSize)
            .Select(x => new ImageListItemDto
            {
                Id = x.Id,
                Title = x.Title,
                Description = x.Description,
                Tags = x.Tags,
                ImageUrl = x.ImageUrl,
                UploaderName = x.Uploader.UserName,
                CreatedAt = x.CreatedAt,
                LikeCount = x.ImageLikes.Count(y => !y.IsDeleted),
                CommentCount = x.ImageComments.Count(y => !y.IsDeleted),
            })
            .ToListAsync(cancellationToken);

        var totalPages = totalCount == 0
            ? 0
            : (int)Math.Ceiling(totalCount / (double)normalizedPageSize);

        return Ok(new PagedResultDto<ImageListItemDto>
        {
            Items = items,
            Page = normalizedPage,
            PageSize = normalizedPageSize,
            TotalCount = totalCount,
            TotalPages = totalPages,
        });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ImageDetailDto>> GetImageById(
        [FromRoute] int id,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = TryGetCurrentUserId();

        var image = await dbContext.Images
            .AsNoTracking()
            .Where(x => x.Id == id && !x.IsDeleted)
            .Select(x => new ImageDetailDto
            {
                Id = x.Id,
                Title = x.Title,
                UploaderId = x.UploaderId,
                Prompt = x.Prompt,
                Description = x.Description,
                Tags = x.Tags,
                ImageUrl = x.ImageUrl,
                UploaderName = x.Uploader.UserName,
                CreatedAt = x.CreatedAt,
                LikeCount = x.ImageLikes.Count(y => !y.IsDeleted),
                CommentCount = x.ImageComments.Count(y => !y.IsDeleted),
                LikedByCurrentUser = currentUserId.HasValue &&
                    x.ImageLikes.Any(y => !y.IsDeleted && y.UserId == currentUserId.Value),
                Comments = x.ImageComments
                    .Where(y => !y.IsDeleted)
                    .OrderBy(y => y.CreatedAt)
                    .Select(y => new ImageCommentDto
                    {
                        Id = y.Id,
                        Content = y.Content,
                        UserName = y.User.UserName,
                        CreatedAt = y.CreatedAt,
                    })
                    .ToList(),
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (image is null)
        {
            return NotFound(new { message = "Image not found." });
        }

        return Ok(image);
    }

    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<ActionResult> DeleteImage(
        [FromRoute] int id,
        CancellationToken cancellationToken = default)
    {
        var userId = GetRequiredCurrentUserId();

        var image = await dbContext.Images
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, cancellationToken);

        if (image is null)
        {
            return NotFound(new { message = "Image not found." });
        }

        if (image.UploaderId != userId)
        {
            return Forbid();
        }

        image.IsDeleted = true;
        image.DeletedAt = DateTime.UtcNow;
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new { message = "Image deleted successfully." });
    }

    [HttpPost("{id:int}/likes")]
    [Authorize]
    public async Task<ActionResult<ImageLikeResponseDto>> LikeImage(
        [FromRoute] int id,
        CancellationToken cancellationToken = default)
    {
        var userId = GetRequiredCurrentUserId();

        var imageExists = await dbContext.Images
            .AnyAsync(x => x.Id == id && !x.IsDeleted, cancellationToken);

        if (!imageExists)
        {
            return NotFound(new { message = "Image not found." });
        }

        var like = await dbContext.ImageLikes
            .FirstOrDefaultAsync(x => x.ImageId == id && x.UserId == userId, cancellationToken);

        var hasChanges = false;
        if (like is null)
        {
            like = new ImageLike
            {
                ImageId = id,
                UserId = userId,
                CreatedAt = DateTime.UtcNow,
                IsDeleted = false,
            };

            dbContext.ImageLikes.Add(like);
            hasChanges = true;
        }
        else if (like.IsDeleted)
        {
            like.IsDeleted = false;
            like.CreatedAt = DateTime.UtcNow;
            hasChanges = true;
        }

        if (hasChanges)
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        var likeCount = await dbContext.ImageLikes
            .CountAsync(x => x.ImageId == id && !x.IsDeleted, cancellationToken);

        return Ok(new ImageLikeResponseDto
        {
            ImageId = id,
            Liked = true,
            LikeCount = likeCount,
        });
    }

    [HttpDelete("{id:int}/likes")]
    [Authorize]
    public async Task<ActionResult<ImageLikeResponseDto>> UnlikeImage(
        [FromRoute] int id,
        CancellationToken cancellationToken = default)
    {
        var userId = GetRequiredCurrentUserId();

        var imageExists = await dbContext.Images
            .AnyAsync(x => x.Id == id && !x.IsDeleted, cancellationToken);

        if (!imageExists)
        {
            return NotFound(new { message = "Image not found." });
        }

        var like = await dbContext.ImageLikes
            .FirstOrDefaultAsync(x => x.ImageId == id && x.UserId == userId, cancellationToken);

        if (like is not null && !like.IsDeleted)
        {
            like.IsDeleted = true;
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        var likeCount = await dbContext.ImageLikes
            .CountAsync(x => x.ImageId == id && !x.IsDeleted, cancellationToken);

        return Ok(new ImageLikeResponseDto
        {
            ImageId = id,
            Liked = false,
            LikeCount = likeCount,
        });
    }

    [HttpGet("{id:int}/comments")]
    public async Task<ActionResult<IReadOnlyList<ImageCommentDto>>> GetComments(
        [FromRoute] int id,
        CancellationToken cancellationToken = default)
    {
        var imageExists = await dbContext.Images
            .AnyAsync(x => x.Id == id && !x.IsDeleted, cancellationToken);

        if (!imageExists)
        {
            return NotFound(new { message = "Image not found." });
        }

        var comments = await dbContext.ImageComments
            .AsNoTracking()
            .Where(x => x.ImageId == id && !x.IsDeleted)
            .OrderBy(x => x.CreatedAt)
            .Select(x => new ImageCommentDto
            {
                Id = x.Id,
                Content = x.Content,
                UserName = x.User.UserName,
                CreatedAt = x.CreatedAt,
            })
            .ToListAsync(cancellationToken);

        return Ok(comments);
    }

    [HttpPost("{id:int}/comments")]
    [Authorize]
    public async Task<ActionResult<ImageCommentDto>> AddComment(
        [FromRoute] int id,
        [FromBody] CreateImageCommentRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var userId = GetRequiredCurrentUserId();
        var content = request.Content.Trim();

        if (string.IsNullOrWhiteSpace(content))
        {
            return BadRequest(new { message = "Comment content is required." });
        }

        var imageExists = await dbContext.Images
            .AnyAsync(x => x.Id == id && !x.IsDeleted, cancellationToken);

        if (!imageExists)
        {
            return NotFound(new { message = "Image not found." });
        }

        var comment = new ImageComment
        {
            ImageId = id,
            UserId = userId,
            Content = content,
            CreatedAt = DateTime.UtcNow,
            IsDeleted = false,
            DeletedAt = null,
        };

        dbContext.ImageComments.Add(comment);
        await dbContext.SaveChangesAsync(cancellationToken);

        var userName = await dbContext.Users
            .Where(x => x.Id == userId)
            .Select(x => x.UserName)
            .FirstAsync(cancellationToken);

        return Ok(new ImageCommentDto
        {
            Id = comment.Id,
            Content = comment.Content,
            UserName = userName,
            CreatedAt = comment.CreatedAt,
        });
    }

    [HttpDelete("{id:int}/comments/{commentId:int}")]
    [Authorize]
    public async Task<ActionResult> DeleteComment(
        [FromRoute] int id,
        [FromRoute] int commentId,
        CancellationToken cancellationToken = default)
    {
        var userId = GetRequiredCurrentUserId();

        var comment = await dbContext.ImageComments
            .Include(x => x.Image)
            .FirstOrDefaultAsync(
                x => x.Id == commentId &&
                    x.ImageId == id &&
                    !x.IsDeleted &&
                    !x.Image.IsDeleted,
                cancellationToken);

        if (comment is null)
        {
            return NotFound(new { message = "Comment not found." });
        }

        if (comment.UserId != userId)
        {
            return Forbid();
        }

        comment.IsDeleted = true;
        comment.DeletedAt = DateTime.UtcNow;
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new { message = "Comment deleted successfully." });
    }

    private int? TryGetCurrentUserId()
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

        return int.TryParse(userIdClaim, out var userId) ? userId : null;
    }

    private int GetRequiredCurrentUserId()
    {
        var userId = TryGetCurrentUserId();

        if (!userId.HasValue)
        {
            throw new InvalidOperationException("Current user id claim is missing.");
        }

        return userId.Value;
    }

    private static string? TrimToNull(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        return value.Trim();
    }
}
