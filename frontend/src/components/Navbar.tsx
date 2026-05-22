import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function Navbar() {
  const navigate = useNavigate()
  const { isAuthenticated, logout, user } = useAuth()

  const handleGalleryClick = () => {
    navigate('/', { state: { resetGalleryAt: Date.now() } })
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <AppBar
      color="transparent"
      elevation={0}
      position="sticky"
      sx={(theme) => ({
        backdropFilter: 'blur(10px)',
        backgroundColor: alpha(theme.palette.background.default, 0.84),
        borderBottom: '1px solid rgba(148, 163, 184, 0.28)',
      })}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: { xs: 66, sm: 74 } }}>
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{
              color: 'text.primary',
              fontWeight: 700,
              letterSpacing: '-0.01em',
              textDecoration: 'none',
            }}
          >
            AI Art Gallery
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          <Stack direction="row" spacing={1}>
            <Button
              onClick={handleGalleryClick}
              sx={{ color: 'text.primary' }}
              variant="text"
            >
              Gallery
            </Button>

            {isAuthenticated ? (
              <>
                <Button component={RouterLink} to="/upload" variant="contained">
                  Upload
                </Button>
                <Typography
                  color="text.secondary"
                  sx={{
                    alignSelf: 'center',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    borderRadius: 999,
                    px: 1.25,
                    py: 0.5,
                  }}
                  variant="body2"
                >
                  {user?.userName ?? 'User'}
                </Typography>
                <Button onClick={handleLogout} variant="outlined">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button component={RouterLink} to="/login" variant="text">
                  Login
                </Button>
                <Button component={RouterLink} to="/register" variant="contained">
                  Register
                </Button>
              </>
            )}
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
