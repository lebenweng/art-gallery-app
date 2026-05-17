# Database Design - AI Image Sharing Web Application

## 1. Database Strategy

Use the same EF Core model for local and cloud environments.

- Local development database: SQL Server Docker container.
- Cloud database: Azure SQL Database.
- EF Core provider: SQL Server provider.

The database stores structured data only. Uploaded image files are stored in Azure Blob Storage. The database stores the image URL returned from Blob Storage.

## 2. Main Tables

## 2.1 Users

Stores regular user accounts. There is no admin role in the first release.

| Column | Type | Required | Notes |
|---|---|---:|---|
| Id | int | Yes | Primary key, identity |
| UserName | nvarchar(80) | Yes | Unique |
| Email | nvarchar(160) | Yes | Unique |
| PasswordHash | nvarchar(300) | Yes | Store hashed password only |
| CreatedAt | datetime2 | Yes | UTC timestamp |
| IsDeleted | bit | Yes | Default false |

Recommended indexes:

- Unique index on `UserName`.
- Unique index on `Email`.

## 2.2 Images

Stores uploaded AI image metadata and Blob image URL.

| Column | Type | Required | Notes |
|---|---|---:|---|
| Id | int | Yes | Primary key, identity |
| Title | nvarchar(160) | Yes | Required |
| Prompt | nvarchar(1000) | No | Original AI prompt |
| Description | nvarchar(1000) | No | User description |
| Tags | nvarchar(300) | No | Simple comma-separated tags, e.g. `fantasy,landscape,robot` |
| ImageUrl | nvarchar(1000) | Yes | URL from Azure Blob Storage or seeded demo URL |
| UploaderId | int | Yes | FK to Users.Id |
| CreatedAt | datetime2 | Yes | UTC timestamp |
| UpdatedAt | datetime2 | No | Optional |
| IsDeleted | bit | Yes | Default false |
| DeletedAt | datetime2 | No | Set only after soft delete |

Recommended indexes:

- Index on `CreatedAt` for newest-first gallery.
- Index on `UploaderId`.
- Optional index on `Title` for simple search.

## 2.3 ImageLikes

Records which user liked which image and when. One user can only like the same image once.

| Column | Type | Required | Notes |
|---|---|---:|---|
| Id | int | Yes | Primary key, identity |
| ImageId | int | Yes | FK to Images.Id |
| UserId | int | Yes | FK to Users.Id |
| CreatedAt | datetime2 | Yes | UTC timestamp |
| IsDeleted | bit | Yes | Default false. Use for unlike if desired. |

Recommended indexes:

- Unique index on `(ImageId, UserId)`.
- Index on `UserId`.

Implementation rule:

- Like: if a like row does not exist, create it. If it exists with `IsDeleted = true`, set `IsDeleted = false` and update `CreatedAt`.
- Unlike: find by `ImageId` and current user id, then set `IsDeleted = true`.

## 2.4 ImageComments

Stores comments for images.

| Column | Type | Required | Notes |
|---|---|---:|---|
| Id | int | Yes | Primary key, identity |
| ImageId | int | Yes | FK to Images.Id |
| UserId | int | Yes | FK to Users.Id |
| Content | nvarchar(1000) | Yes | Comment text |
| CreatedAt | datetime2 | Yes | UTC timestamp |
| IsDeleted | bit | Yes | Default false |
| DeletedAt | datetime2 | No | Set only after soft delete |

Recommended indexes:

- Index on `ImageId`.
- Index on `UserId`.
- Index on `CreatedAt`.

## 3. Relationships

- One User has many Images.
- One User has many ImageLikes.
- One User has many ImageComments.
- One Image has many ImageLikes.
- One Image has many ImageComments.
- One User can like the same Image only once.

Recommended EF Core delete behavior:

- Do not use automatic cascade delete for normal application delete actions.
- Use soft delete for Images and ImageComments.
- For database FK configuration, use `DeleteBehavior.Restrict` or `DeleteBehavior.NoAction` to avoid accidental physical deletion.

## 4. Soft Delete Rules

### Images

When a user deletes their own image:

- Set `Images.IsDeleted = true`.
- Set `Images.DeletedAt = DateTime.UtcNow`.
- Do not physically delete the database row.
- Do not physically delete the Blob file in the first release.
- Hide deleted images from gallery, search, and detail views.

### Comments

When a user deletes their own comment:

- Set `ImageComments.IsDeleted = true`.
- Set `ImageComments.DeletedAt = DateTime.UtcNow`.
- Hide deleted comments from normal detail views.

### Likes

Unlike can be implemented by:

- Setting `ImageLikes.IsDeleted = true`; 

Preferred first-release approach: soft delete likes by setting `IsDeleted = true` so that the unique index on `(ImageId, UserId)` can still prevent duplicates.

## 5. Search and Pagination

Basic search should match:

- Title
- Prompt
- Description
- Tags

Only return images where `IsDeleted = false`.

Default sort:

- `CreatedAt DESC`

Default pagination:

- `page = 1`
- `pageSize = 12`

Maximum page size:

- Keep it simple. A hard-coded maximum such as 50 is acceptable.

## 6. Seed Demo Data

Add seed data for presentation stability.

Recommended seed data:

- 3 demo users.
- 8 to 12 demo images.
- Each image should include title, prompt, description, tags, image URL, uploader, and CreatedAt.
- Some images should have comments.
- Some images should have likes.

Important:

- Seed image URLs can be public demo image URLs or pre-uploaded Azure Blob URLs.
- Do not rely on manual data entry for the presentation.

## 7. Suggested EF Core Entity Names

Use these entity names:

- `User`
- `Image`
- `ImageLike`
- `ImageComment`

Suggested DbSet names:

```csharp
public DbSet<User> Users { get; set; }
public DbSet<Image> Images { get; set; }
public DbSet<ImageLike> ImageLikes { get; set; }
public DbSet<ImageComment> ImageComments { get; set; }
```

## 8. Migration

Create an initial migration after implementing entities and DbContext.

Suggested migration name:

```bash
dotnet ef migrations add InitialCreate
```

Then apply it locally:

```bash
dotnet ef database update
```
