import { Box, Container } from '@mui/material'
import { Route, Routes } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { RequireAuth } from './components/RequireAuth'
import { GalleryPage } from './pages/GalleryPage'
import { ImageDetailPage } from './pages/ImageDetailPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { UploadPage } from './pages/UploadPage'

function App() {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Navbar />

      <Container component="main" maxWidth="md" sx={{ py: 6 }}>
        <Routes>
          <Route path="/" element={<GalleryPage />} />
          <Route path="/images/:id" element={<ImageDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/upload" element={<UploadPage />} />
          </Route>
        </Routes>
      </Container>
    </Box>
  )
}

export default App
