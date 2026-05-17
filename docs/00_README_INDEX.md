# AI Image Sharing Web Application -


Most important project decisions:

- Frontend: React + TypeScript + MUI + Vite.
- Backend: .NET Web API + EF Core + JWT.
- Local database: SQL Server running in Docker container.
- Cloud database: Azure SQL Database.
- Backend cloud hosting: Azure App Service, not Azure Virtual Machines.
- Frontend cloud hosting: Azure Static Web Apps.
- Image storage: minimal Azure Blob Storage upload only.
- User roles: regular users only.
- Deletion: soft delete only.
- `/api/health`: out of scope.
