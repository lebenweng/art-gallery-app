import type { AuthUser } from '../services/authService'

const TOKEN_STORAGE_KEY = 'art_gallery_token'
const USER_STORAGE_KEY = 'art_gallery_user'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function removeStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export function getStoredUser(): AuthUser | null {
  const rawUser = localStorage.getItem(USER_STORAGE_KEY)

  if (!rawUser) {
    return null
  }

  try {
    const parsedUser = JSON.parse(rawUser) as Partial<AuthUser>

    if (
      typeof parsedUser.id === 'number' &&
      typeof parsedUser.userName === 'string' &&
      typeof parsedUser.email === 'string'
    ) {
      return {
        id: parsedUser.id,
        userName: parsedUser.userName,
        email: parsedUser.email,
      }
    }
  } catch {
    return null
  }

  return null
}

export function setStoredUser(user: AuthUser): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

export function removeStoredUser(): void {
  localStorage.removeItem(USER_STORAGE_KEY)
}
