# API Design - AI Image Sharing Web Application

## 1. General API Rules

Base URL during local development:

```text
https://localhost:{backend-port}/api
```

Base URL after Azure deployment:

```text
https://{backend-app-service-name}.azurewebsites.net/api
```

Authentication:

```http
Authorization: Bearer {jwt_token}
```

Response format should be simple JSON. Use DTOs. Do not expose password hashes.

## 2. Authentication APIs

## 2.1 Register

```http
POST /api/auth/register
```

Request:

```json
{
  "userName": "demo_user",
  "email": "demo@example.com",
  "password": "Password123!"
}
```

Response:

```json
{
  "id": 1,
  "userName": "demo_user",
  "email": "demo@example.com"
}
```

Rules:

- UserName must be unique.
- Email must be unique.
- Store password hash only.

## 2.2 Login

```http
POST /api/auth/login
```

Request:

```json
{
  "email": "demo@example.com",
  "password": "Password123!"
}
```

Response:

```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "userName": "demo_user",
    "email": "demo@example.com"
  }
}
```

Rules:

- Return JWT after successful login.
- Do not implement refresh token.
- Logout is handled by the frontend removing the stored token.

## 3. Image APIs

## 3.1 Get Image List

```http
GET /api/images?page=1&pageSize=12&q=robot
```

Authentication:

- Not required.

Query parameters:

| Name | Required | Notes |
|---|---:|---|
| page | No | Default 1 |
| pageSize | No | Default 12 |
| q | No | Keyword search across title, prompt, description, tags |

Response:

```json
{
  "items": [
    {
      "id": 1,
      "title": "Cyberpunk Robot",
      "description": "A robot in a neon city",
      "tags": "robot,cyberpunk,city",
      "imageUrl": "https://...",
      "uploaderName": "demo_user",
      "createdAt": "2026-05-14T00:00:00Z",
      "likeCount": 5,
      "commentCount": 2
    }
  ],
  "page": 1,
  "pageSize": 12,
  "totalCount": 30,
  "totalPages": 3
}
```

Rules:

- Only return images where `IsDeleted = false`.
- Sort by `CreatedAt DESC`.
- Include uploader name, like count, and comment count.

## 3.2 Get Image Detail

```http
GET /api/images/{id}
```

Authentication:

- Not required.
- If a valid token is provided, optionally include whether the current user liked the image.

Response:

```json
{
  "id": 1,
  "title": "Cyberpunk Robot",
  "prompt": "A futuristic robot walking in a neon city",
  "description": "An AI-generated cyberpunk image.",
  "tags": "robot,cyberpunk,city",
  "imageUrl": "https://...",
  "uploaderName": "demo_user",
  "createdAt": "2026-05-14T00:00:00Z",
  "likeCount": 5,
  "commentCount": 2,
  "likedByCurrentUser": false,
  "comments": [
    {
      "id": 10,
      "content": "Great image!",
      "userName": "alice",
      "createdAt": "2026-05-14T01:00:00Z"
    }
  ]
}
```

Rules:

- Return 404 if image does not exist or is soft deleted.
- Comments should exclude soft-deleted comments.

## 3.3 Upload Image

```http
POST /api/images
```

Authentication:

- Required.

Request type:

```text
multipart/form-data
```

Form fields:

| Field | Required | Notes |
|---|---:|---|
| title | Yes | Image title |
| prompt | No | AI prompt |
| description | No | Description |
| tags | No | Comma-separated tags |
| imageFile | Yes | Uploaded image file |

Response:

```json
{
  "id": 1,
  "title": "Cyberpunk Robot",
  "imageUrl": "https://..."
}
```

Rules:

- Upload file to Azure Blob Storage.
- Store only returned URL in SQL database.
- Associate image with current authenticated user.
- Do not implement thumbnail generation.
- Do not implement upload progress.
- Do not implement physical Blob deletion.

## 3.4 Soft Delete Own Image

```http
DELETE /api/images/{id}
```

Authentication:

- Required.

Rules:

- Only the uploader can delete the image.
- Set `IsDeleted = true` and `DeletedAt = DateTime.UtcNow`.
- Do not physically delete the Blob file.

Response:

```json
{
  "message": "Image deleted successfully."
}
```

## 4. Like APIs

## 4.1 Like Image

```http
POST /api/images/{id}/likes
```

Authentication:

- Required.

Rules:

- One user can only like the same image once.
- If an existing soft-deleted like exists, reactivate it.
- Return updated like count.

Response:

```json
{
  "imageId": 1,
  "liked": true,
  "likeCount": 6
}
```

## 4.2 Unlike Image

```http
DELETE /api/images/{id}/likes
```

Authentication:

- Required.

Rules:

- The API does not need `imageLikeId`.
- Backend finds the like by current user id and image id.
- Set `IsDeleted = true` or remove the row.
- Preferred first-release approach: set `IsDeleted = true`.

Response:

```json
{
  "imageId": 1,
  "liked": false,
  "likeCount": 5
}
```

## 5. Comment APIs

## 5.1 Get Comments for Image

```http
GET /api/images/{id}/comments
```

Authentication:

- Not required.

Response:

```json
[
  {
    "id": 10,
    "content": "Great image!",
    "userName": "alice",
    "createdAt": "2026-05-14T01:00:00Z"
  }
]
```

Rules:

- Exclude soft-deleted comments.
- Sort by `CreatedAt ASC` or `CreatedAt DESC`. Keep it consistent.

## 5.2 Add Comment

```http
POST /api/images/{id}/comments
```

Authentication:

- Required.

Request:

```json
{
  "content": "Great image!"
}
```

Response:

```json
{
  "id": 10,
  "content": "Great image!",
  "userName": "alice",
  "createdAt": "2026-05-14T01:00:00Z"
}
```

Rules:

- Content is required.
- Associate comment with current user.

## 5.3 Soft Delete Own Comment

```http
DELETE /api/images/{imageId}/comments/{commentId}
```

Authentication:

- Required.

Rules:

- Only comment owner can delete their own comment.
- Set `IsDeleted = true` and `DeletedAt = DateTime.UtcNow`.

Response:

```json
{
  "message": "Comment deleted successfully."
}
```

## 6. APIs Not Required

Do not implement:

- `/api/health`
- Admin APIs
- User profile APIs
- Password reset APIs
- Email verification APIs
- AI image generation APIs
