# Art Gallery App

Local project skeleton for the AI image sharing application.

## Stack

- Backend: .NET Web API (`backend/ArtGallery.Api`)
- Frontend: React + TypeScript + Vite + MUI (`frontend`)
- Local database: SQL Server in Docker (`docker-compose.yml`)

## Local Setup

1. Start SQL Server:

   ```bash
   docker compose up -d
   ```

2. Run backend:

   ```bash
   cd backend/ArtGallery.Api
   dotnet restore
   dotnet run
   ```

3. Run frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Local Configuration

- Backend development connection string is in
  `backend/ArtGallery.Api/appsettings.Development.json`.
- Frontend API base URL should be set in `frontend/.env.local`:

  ```env
  VITE_API_BASE_URL=https://localhost:5001/api
  ```

Adjust the backend port if your local launch profile uses a different port.
