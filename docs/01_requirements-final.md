# Final Requirements - AI Image Sharing Web Application on Microsoft Azure

## 1. Project Overview

This project is an AI image sharing web application. It allows regular users to register, log in, upload AI-generated images with metadata, browse a public gallery, view image details, like images, and comment on images.

The system uses a three-tier architecture:

- Client layer: React + TypeScript + MUI frontend.
- Backend layer: .NET Web API exposing RESTful endpoints.
- Data layer: SQL database for structured data and Azure Blob Storage for uploaded image files.

## 2. Final Technology Stack

### Frontend

- React
- TypeScript
- MUI / Material UI
- Vite
- Deployed to Azure Static Web Apps

### Backend

- .NET Web API
- EF Core
- JWT authentication
- Deployed to Azure App Service

### Database

- Local development: SQL Server in Docker container
- Cloud deployment: Azure SQL Database

### Image Storage

- Azure Blob Storage
- Minimal upload only
- Store only image URLs in the SQL database

### Source Control

- Git
- GitHub repository

## 3. Key Scope Decisions

### In Scope

- Regular user registration and login.
- JWT-based authentication.
- Public gallery for browsing uploaded images.
- Image detail page.
- Image upload with title, prompt, tags, and description.
- Minimal Azure Blob Storage upload.
- Store image metadata and Blob image URL in SQL database.
- Like and unlike images.
- Add and view comments.
- Soft delete own images.
- Soft delete own comments.
- Basic keyword search.
- Basic pagination.
- Show like count.
- Show comment count.
- Show uploader name.
- Seed demo data.
- Azure deployment.

### Out of Scope

- Admin role.
- Admin dashboard.
- Email verification.
- Forgot password.
- Refresh token.
- Token blacklist logout.
- Advanced role-based access control.
- Multi-tag advanced filtering.
- Strict file size validation.
- Strict image type validation.
- Thumbnail generation.
- Image compression.
- Upload progress bar.
- Private Blob access or SAS token management.
- Physical deletion from Azure Blob Storage.
- AI image generation inside the application.
- User profile page.
- Follow, favourite, or notification system.
- `/api/health` endpoint.

## 4. Priorities

## P0 - Must Complete

1. Register.
2. Login.
3. JWT authentication.
4. Logout by removing token on the frontend.
5. Upload image with title, prompt, tags, and description.
6. Minimal Azure Blob Storage upload.
7. Store ImageUrl and metadata in SQL database.
8. Gallery page.
9. Image detail page.
10. Like / unlike image.
11. Add comment.
12. View comments.
13. Soft delete own image.
14. Soft delete own comment.
15. Frontend deployed to Azure Static Web Apps.
16. Backend deployed to Azure App Service.
17. Database deployed to Azure SQL Database.

## P1 - Should Complete If P0 Is Stable

1. Basic keyword search.
2. Basic pagination.
3. Show like count.
4. Show comment count.
5. Show uploader name.
6. Seed demo data.

## P2 - Future Work / Do Not Implement Now

1. Admin role.
2. Admin dashboard.
3. Email verification.
4. Forgot password.
5. Refresh token.
6. Token blacklist logout.
7. Advanced role-based access control.
8. Multi-tag advanced filtering.
9. File size validation.
10. Strict image type validation.
11. Thumbnail generation.
12. Image compression.
13. Upload progress bar.
14. Private Blob access or SAS token.
15. Physical deletion from Azure Blob Storage.
16. AI image generation inside the app.
17. User profile page.
18. `/api/health` endpoint.

## 5. User Stories

### Authentication

- As a new user, I want to register with a username, email, and password so that I can upload and interact with images.
- As a registered user, I want to log in so that I can access protected features.
- As a logged-in user, I want to log out by clearing my local session.

### Gallery

- As any visitor, I want to browse images in a gallery so that I can explore AI-generated images.
- As any visitor, I want to search images by keyword so that I can find relevant content.
- As any visitor, I want gallery results to be paginated so that the page remains usable.

### Image Upload

- As an authenticated user, I want to upload an AI-generated image with title, prompt, tags, and description.
- As an authenticated user, I want the image file to be stored in Azure Blob Storage while metadata is stored in the database.

### Image Detail

- As any visitor, I want to open an image detail page and view title, prompt, tags, description, uploader name, upload date, likes, and comments.

### Likes

- As an authenticated user, I want to like an image.
- As an authenticated user, I want to unlike an image.
- As the system, I must ensure one user can only like the same image once.

### Comments

- As an authenticated user, I want to add a comment to an image.
- As any visitor, I want to read comments.
- As an authenticated user, I want to soft delete my own comments.

### Soft Delete

- As an authenticated user, I want to delete my own uploaded image.
- As the system, deleted images and comments should be hidden from normal views using `IsDeleted = true`.
- Physical Blob deletion is not required in the first release.

## 6. Acceptance Criteria

The project is acceptable when:

- The backend starts locally and exposes Swagger.
- The frontend starts locally and can call the backend.
- SQL Server runs locally in Docker.
- EF Core migrations can create the local database.
- Users can register and log in.
- A logged-in user can upload an image.
- Uploaded image files are stored in Azure Blob Storage after Blob integration is added.
- Image metadata and URL are saved in the SQL database.
- Gallery and image detail pages work.
- Like, unlike, add comment, view comments, soft delete own image, and soft delete own comment work.
- Basic search, pagination, counts, uploader name, and seed demo data are implemented where possible.
- The backend is deployable to Azure App Service.
- The frontend is deployable to Azure Static Web Apps.
- The cloud database uses Azure SQL Database.
