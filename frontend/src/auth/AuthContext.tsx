import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getStoredToken,
  getStoredUser,
  removeStoredToken,
  removeStoredUser,
  setStoredToken,
  setStoredUser,
} from './tokenStorage'
import {
  login as loginRequest,
  register as registerRequest,
  type AuthUser,
  type LoginRequest,
  type RegisterRequest,
} from '../services/authService'

interface AuthContextValue {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  register: (request: RegisterRequest) => Promise<AuthUser>
  login: (request: LoginRequest) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function getInitialAuthState(): { token: string | null; user: AuthUser | null } {
  const token = getStoredToken()
  const user = getStoredUser()

  if (token && user) {
    return { token, user }
  }

  removeStoredToken()
  removeStoredUser()
  return { token: null, user: null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState(getInitialAuthState)

  const register = useCallback(async (request: RegisterRequest) => {
    return registerRequest(request)
  }, [])

  const login = useCallback(async (request: LoginRequest) => {
    const response = await loginRequest(request)
    setStoredToken(response.token)
    setStoredUser(response.user)
    setAuthState({ token: response.token, user: response.user })
    return response.user
  }, [])

  const logout = useCallback(() => {
    removeStoredToken()
    removeStoredUser()
    setAuthState({ token: null, user: null })
  }, [])

  const value = useMemo(
    () => ({
      token: authState.token,
      user: authState.user,
      isAuthenticated: Boolean(authState.token && authState.user),
      register,
      login,
      logout,
    }),
    [authState.token, authState.user, login, logout, register],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }

  return context
}
