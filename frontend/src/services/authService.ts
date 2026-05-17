import { apiClient } from '../api/apiClient'

export interface RegisterRequest {
  userName: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  userName: string
  email: string
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

export async function register(request: RegisterRequest): Promise<AuthUser> {
  const response = await apiClient.post<AuthUser>('/auth/register', request)
  return response.data
}

export async function login(request: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login', request)
  return response.data
}
