import { Alert, Paper, Stack, Typography } from '@mui/material'

export function HomePage() {
  return (
    <Paper elevation={0} sx={{ p: 4, borderRadius: 3 }}>
      <Stack spacing={2}>
        <Typography component="h2" variant="h4" sx={{ fontWeight: 700 }}>
          Project Skeleton Ready
        </Typography>
        <Typography color="text.secondary">
          Frontend foundation is set up with React, TypeScript, Vite, MUI, and
          routing. Feature pages and API integration will be added in later
          tasks.
        </Typography>
        <Alert severity="info">
          Task 0 only: no business features are implemented yet.
        </Alert>
      </Stack>
    </Paper>
  )
}
