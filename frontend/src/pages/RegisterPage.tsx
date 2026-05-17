import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import axios from 'axios'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [userName, setUserName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await register({
        userName: userName.trim(),
        email: email.trim(),
        password,
      })

      navigate('/login', {
        replace: true,
        state: { registered: true },
      })
    } catch (submitError) {
      if (axios.isAxiosError<{ message?: string }>(submitError)) {
        setError(submitError.response?.data?.message ?? 'Register failed.')
      } else {
        setError('Register failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Paper elevation={0} sx={{ mx: 'auto', maxWidth: 460, borderRadius: 3, p: 4 }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Register
          </Typography>
          <Typography color="text.secondary">
            Create your account to start using the app.
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2}>
            <TextField
              autoComplete="username"
              fullWidth
              label="User name"
              onChange={(event) => setUserName(event.target.value)}
              required
              value={userName}
            />
            <TextField
              autoComplete="email"
              fullWidth
              label="Email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
            <TextField
              autoComplete="new-password"
              fullWidth
              label="Password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type={showPassword ? 'text' : 'password'}
              value={password}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        edge="end"
                        onClick={() => setShowPassword((prev) => !prev)}
                        onMouseDown={(event) => event.preventDefault()}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button disabled={loading} type="submit" variant="contained">
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </Stack>
        </Box>

        <Typography color="text.secondary" variant="body2">
          Already registered?{' '}
          <Link color="primary" component={RouterLink} to="/login" underline="hover">
            Login
          </Link>
        </Typography>
      </Stack>
    </Paper>
  )
}
