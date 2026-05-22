import CollectionsRounded from '@mui/icons-material/CollectionsRounded'
import DashboardRounded from '@mui/icons-material/DashboardRounded'
import LoginRounded from '@mui/icons-material/LoginRounded'
import PersonAddRounded from '@mui/icons-material/PersonAddRounded'
import UploadRounded from '@mui/icons-material/UploadRounded'
import { Box, Button, Container, Paper, Stack, Typography } from '@mui/material'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { Navbar } from './components/Navbar'
import { RequireAuth } from './components/RequireAuth'
import { GalleryPage } from './pages/GalleryPage'
import { ImageDetailPage } from './pages/ImageDetailPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { UploadPage } from './pages/UploadPage'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const isGalleryArea = location.pathname === '/' || location.pathname.startsWith('/images/')

  const handleGalleryClick = () => {
    navigate('/', { state: { resetGalleryAt: Date.now() } })
  }

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Navbar />

      <Container component="main" maxWidth="xl" sx={{ pb: 6, pt: { xs: 3, md: 4 } }}>
        <Box
          sx={{
            display: 'grid',
            gap: 3,
            gridTemplateColumns: { xs: '1fr', md: '240px minmax(0, 1fr)' },
          }}
        >
          <Paper
            component="aside"
            sx={{
              alignSelf: 'start',
              borderRadius: 3,
              display: { xs: 'none', md: 'block' },
              p: 2.25,
              position: 'sticky',
              top: 94,
            }}
          >
            <Stack spacing={2}>
              <Box>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                  <DashboardRounded color="primary" fontSize="small" />
                  <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
                    Gallery Dashboard
                  </Typography>
                </Stack>
                <Typography color="text.secondary" variant="caption">
                  {isAuthenticated ? `Signed in as ${user?.userName ?? 'User'}` : 'Public access'}
                </Typography>
              </Box>

              <Stack spacing={1}>
                <Button
                  fullWidth
                  onClick={handleGalleryClick}
                  startIcon={<CollectionsRounded />}
                  sx={{ justifyContent: 'flex-start', px: 1.5 }}
                  variant={isGalleryArea ? 'contained' : 'text'}
                >
                  Gallery
                </Button>

                {isAuthenticated ? (
                  <Button
                    fullWidth
                    onClick={() => navigate('/upload')}
                    startIcon={<UploadRounded />}
                    sx={{ justifyContent: 'flex-start', px: 1.5 }}
                    variant={location.pathname === '/upload' ? 'contained' : 'text'}
                  >
                    Upload
                  </Button>
                ) : (
                  <>
                    <Button
                      fullWidth
                      onClick={() => navigate('/login')}
                      startIcon={<LoginRounded />}
                      sx={{ justifyContent: 'flex-start', px: 1.5 }}
                      variant={location.pathname === '/login' ? 'contained' : 'text'}
                    >
                      Login
                    </Button>
                    <Button
                      fullWidth
                      onClick={() => navigate('/register')}
                      startIcon={<PersonAddRounded />}
                      sx={{ justifyContent: 'flex-start', px: 1.5 }}
                      variant={location.pathname === '/register' ? 'contained' : 'text'}
                    >
                      Register
                    </Button>
                  </>
                )}
              </Stack>
            </Stack>
          </Paper>

          <Box sx={{ minWidth: 0 }}>
            <Routes>
              <Route path="/" element={<GalleryPage />} />
              <Route path="/images/:id" element={<ImageDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route element={<RequireAuth />}>
                <Route path="/upload" element={<UploadPage />} />
              </Route>
            </Routes>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}

export default App
