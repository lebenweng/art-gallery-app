# Local Development Setup

## 1. Local vs Cloud Database Rule

Use this rule throughout the project:

- Local development: SQL Server in Docker container.
- Cloud deployment: Azure SQL Database.

Do not use local database connection strings in Azure.
Do not commit real passwords, JWT secrets, or Azure connection strings to GitHub.

## 2. Recommended Local Project Structure

```text
art-gallery-app/
  backend/
    ArtGallery.Api/
  frontend/
  docs/
  docker-compose.yml
  README.md
```

## 3. Local SQL Server with Docker

Create `docker-compose.yml` in the project root:

```yaml
services:
  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: artgallery-sql
    environment:
      ACCEPT_EULA: "Y"
      MSSQL_SA_PASSWORD: "Password"
    ports:
      - "1433:1433"
    volumes:
      - sqlserver_data:/var/opt/mssql

volumes:
  sqlserver_data:
```

Start SQL Server:

```bash
docker compose up -d
```

Check container:

```bash
docker ps
```

Local connection string:

```text
Server=localhost,1433;Database=ArtGalleryDb;User Id=sa;Password=Password;TrustServerCertificate=True;
```

If local port 1433 is already used, change Docker mapping to:

```yaml
ports:
  - "14330:1433"
```

Then use:

```text
Server=localhost,14330;Database=ArtGalleryDb;User Id=sa;Password=Password;TrustServerCertificate=True;
```

## 4. Backend Setup

From project root:

```bash
mkdir backend
cd backend
dotnet new webapi -n ArtGallery.Api
cd ArtGallery.Api
```

Add packages:

```bash
dotnet add package Microsoft.EntityFrameworkCore.SqlServer
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
dotnet add package Azure.Storage.Blobs
dotnet add package BCrypt.Net-Next
```

Install EF tool if needed:

```bash
dotnet tool install --global dotnet-ef
```

Backend local `appsettings.Development.json` should contain local-only values:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=ArtGalleryDb;User Id=sa;Password=Password;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "local-development-jwt-key-change-in-azure",
    "Issuer": "ArtGallery.Api",
    "Audience": "ArtGallery.Client"
  },
  "BlobStorage": {
    "ConnectionString": "UseDevelopmentStorage=false;PLACEHOLDER_FOR_LOCAL_OR_AZURE_BLOB_CONNECTION_STRING",
    "ContainerName": "ai-images"
  }
}
```

Important:

- Do not commit real Azure Blob connection strings.
- For early backend tasks, Blob Storage can wait until Task 5.
- Gallery/detail can be developed first using seed image URLs.

Run backend:

```bash
dotnet run
```

Open Swagger:

```text
https://localhost:{port}/swagger
```

## 5. EF Core Migration

After entities and DbContext are implemented:

```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

If EF cannot connect:

1. Check Docker container is running.
2. Check SQL Server password.
3. Check port mapping.
4. Check `TrustServerCertificate=True`.
5. Check that the backend is using `appsettings.Development.json`.

## 6. Frontend Setup

From project root:

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material axios react-router-dom
```

Create `.env.local`:

```text
VITE_API_BASE_URL=https://localhost:{backend-port}/api
```

Run frontend:

```bash
npm run dev
```

Default Vite URL is usually:

```text
http://localhost:5173
```

Backend CORS should allow:

```text
http://localhost:5173
```

## 7. Local Development Order for Day 1

Day 1 should focus on environment and skeleton, not full features.

Recommended order:

/* 1. Create GitHub repo.  */
2. Create project folder.
3. Add docs folder and put Codex docs inside.
4. Add `docker-compose.yml` for SQL Server.
5. Start SQL Server container.
6. Create backend .NET Web API project.
7. Add required backend packages.
8. Run backend and open Swagger.
9. Create frontend React + TypeScript + Vite project.
10. Add MUI and routing dependencies.
11. Run frontend.
12. Configure CORS so frontend can call backend later.
13. Commit initial skeleton.


## 8. Local Development Order After Day 1

Recommended order:

1. Task 1: database entities and migration.
2. Task 2: auth APIs.
3. Task 3: image read APIs and seed data.
4. Task 4: likes and comments.
5. Task 6: frontend auth foundation.
6. Task 7: gallery and detail frontend.
7. Task 5: minimal Blob upload.
8. Task 8: upload frontend.
9. Task 9: local integration testing.
10. Task 10: Azure config preparation.

Blob upload is intentionally not first. The gallery and detail pages can be built using seed image URLs first.

## 9. Cloud Deployment Difference

Local:

```text
SQL Server Docker container
Connection string in appsettings.Development.json
Frontend VITE_API_BASE_URL points to localhost backend
```

Cloud:

```text
Azure SQL Database
Connection string stored in Azure App Service Configuration
JWT secret stored in Azure App Service Configuration
Blob Storage connection string stored in Azure App Service Configuration
Frontend VITE_API_BASE_URL points to Azure App Service backend URL
```

Do not deploy backend to Azure Virtual Machines.
Use Azure App Service.
