using ArtGallery.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace ArtGallery.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();

    public DbSet<Image> Images => Set<Image>();

    public DbSet<ImageLike> ImageLikes => Set<ImageLike>();

    public DbSet<ImageComment> ImageComments => Set<ImageComment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ConfigureUsers(modelBuilder);
        ConfigureImages(modelBuilder);
        ConfigureImageLikes(modelBuilder);
        ConfigureImageComments(modelBuilder);
    }

    private static void ConfigureUsers(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.UserName).IsRequired().HasMaxLength(80);
            entity.Property(x => x.Email).IsRequired().HasMaxLength(160);
            entity.Property(x => x.PasswordHash).IsRequired().HasMaxLength(300);
            entity.Property(x => x.CreatedAt).HasColumnType("datetime2");
            entity.Property(x => x.IsDeleted).HasDefaultValue(false);

            entity.HasIndex(x => x.UserName).IsUnique();
            entity.HasIndex(x => x.Email).IsUnique();
        });
    }

    private static void ConfigureImages(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Image>(entity =>
        {
            entity.ToTable("Images");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.Title).IsRequired().HasMaxLength(160);
            entity.Property(x => x.Prompt).HasMaxLength(1000);
            entity.Property(x => x.Description).HasMaxLength(1000);
            entity.Property(x => x.Tags).HasMaxLength(300);
            entity.Property(x => x.ImageUrl).IsRequired().HasMaxLength(1000);
            entity.Property(x => x.CreatedAt).HasColumnType("datetime2");
            entity.Property(x => x.UpdatedAt).HasColumnType("datetime2");
            entity.Property(x => x.DeletedAt).HasColumnType("datetime2");
            entity.Property(x => x.IsDeleted).HasDefaultValue(false);

            entity.HasIndex(x => x.CreatedAt);
            entity.HasIndex(x => x.UploaderId);
            entity.HasIndex(x => x.Title);

            entity.HasOne(x => x.Uploader)
                .WithMany(x => x.Images)
                .HasForeignKey(x => x.UploaderId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureImageLikes(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ImageLike>(entity =>
        {
            entity.ToTable("ImageLikes");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.CreatedAt).HasColumnType("datetime2");
            entity.Property(x => x.IsDeleted).HasDefaultValue(false);

            entity.HasIndex(x => new { x.ImageId, x.UserId }).IsUnique();
            entity.HasIndex(x => x.UserId);

            entity.HasOne(x => x.Image)
                .WithMany(x => x.ImageLikes)
                .HasForeignKey(x => x.ImageId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.User)
                .WithMany(x => x.ImageLikes)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureImageComments(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ImageComment>(entity =>
        {
            entity.ToTable("ImageComments");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.Content).IsRequired().HasMaxLength(1000);
            entity.Property(x => x.CreatedAt).HasColumnType("datetime2");
            entity.Property(x => x.DeletedAt).HasColumnType("datetime2");
            entity.Property(x => x.IsDeleted).HasDefaultValue(false);

            entity.HasIndex(x => x.ImageId);
            entity.HasIndex(x => x.UserId);
            entity.HasIndex(x => x.CreatedAt);

            entity.HasOne(x => x.Image)
                .WithMany(x => x.ImageComments)
                .HasForeignKey(x => x.ImageId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.User)
                .WithMany(x => x.ImageComments)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
