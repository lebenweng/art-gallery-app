# Frontend Pages - React + TypeScript + MUI

## 1. Frontend Strategy

Use React + TypeScript + MUI + Vite.

Keep the UI clean and simple. The goal is a stable student project demo, not a complex commercial UI.

Recommended dependencies:

- `@mui/material`
- `@mui/icons-material`
- `@emotion/react`
- `@emotion/styled`
- `react-router-dom`
- `axios`

## 2. Routes

Recommended routes:

| Route | Page | Auth Required |
|---|---|---:|
| `/` | Gallery page | No |
| `/images/:id` | Image detail page | No |
| `/login` | Login page | No |
| `/register` | Register page | No |
| `/upload` | Upload image page | Yes |

Optional route:

| Route | Page | Auth Required |
|---|---|---:|
| `/my-images` | My uploaded images | Yes |

Only add optional route if P0 is already stable.

## 3. Shared Components

## 3.1 App Layout

Components:

- `App.tsx`
- `main.tsx`
- `Layout.tsx`
- `Navbar.tsx`

Navbar should show:

- App name: AI Image Gallery
- Gallery link
- Upload link if logged in
- Login / Register if logged out
- User name + Logout if logged in

Logout rule:

- Remove JWT token from localStorage.
- Clear current user state.
- Navigate to `/`.

## 3.2 API Client

Create:

```text
src/api/apiClient.ts
```

Rules:

- Use Axios.
- Read base URL from `import.meta.env.VITE_API_BASE_URL`.
- Add JWT token from localStorage to `Authorization` header if available.

Example environment variable:

```text
VITE_API_BASE_URL=https://localhost:7001/api
```

## 3.3 Auth Context

Create:

```text
src/auth/AuthContext.tsx
```

Responsibilities:

- Store current user.
- Store JWT token.
- Provide login, register, and logout methods.
- Persist token in localStorage.

Keep it simple. Do not implement refresh token.

## 4. Pages

## 4.1 Gallery Page

Route:

```text
/
```

Features:

- Display images as MUI Cards.
- Show image thumbnail / image preview.
- Show title.
- Show tags.
- Show uploader name.
- Show like count.
- Show comment count.
- Basic search input.
- Basic pagination.
- Click card to open detail page.

API:

```http
GET /api/images?page=1&pageSize=12&q=keyword
```

## 4.2 Image Detail Page

Route:

```text
/images/:id
```

Features:

- Display full image.
- Display title, prompt, description, tags, uploader name, upload date.
- Display like count and comment count.
- If logged in, allow like / unlike.
- Display comments.
- If logged in, allow adding comment.
- If current user owns a comment, allow deleting own comment.
- If current user owns the image, allow deleting own image.

APIs:

```http
GET /api/images/{id}
POST /api/images/{id}/likes
DELETE /api/images/{id}/likes
POST /api/images/{id}/comments
DELETE /api/images/{imageId}/comments/{commentId}
DELETE /api/images/{id}
```

## 4.3 Login Page

Route:

```text
/login
```

Fields:

- Email
- Password

API:

```http
POST /api/auth/login
```

After successful login:

- Store token.
- Store user info.
- Navigate to `/`.

## 4.4 Register Page

Route:

```text
/register
```

Fields:

- User name
- Email
- Password

API:

```http
POST /api/auth/register
```

After successful register:

- Either navigate to login page; or
- Automatically log in if backend returns token.

Simpler first-release rule:

- Register successfully, then navigate to `/login`.

## 4.5 Upload Image Page

Route:

```text
/upload
```

Auth required:

- Yes.

Fields:

- Title
- Prompt
- Description
- Tags
- Image file

API:

```http
POST /api/images
Content-Type: multipart/form-data
```

After successful upload:

- Navigate to image detail page; or
- Navigate to gallery page.

Preferred:

- Navigate to detail page if API returns new image id.

## 5. UI Guidelines

Use MUI components:

- `Container`
- `AppBar`
- `Toolbar`
- `Button`
- `Card`
- `CardMedia`
- `CardContent`
- `TextField`
- `Grid`
- `Stack`
- `Typography`
- `Pagination`
- `Chip`
- `Alert`
- `CircularProgress`

Keep design simple:

- Gallery grid layout.
- Clear loading state.
- Clear error message.
- No advanced animations.
- No complicated profile page.

## 6. Environment Variables

Local:

```text
VITE_API_BASE_URL=https://localhost:{backend-port}/api
```

Azure Static Web Apps:

```text
VITE_API_BASE_URL=https://{backend-app-service-name}.azurewebsites.net/api
```

Do not hard-code production backend URL in source files.
