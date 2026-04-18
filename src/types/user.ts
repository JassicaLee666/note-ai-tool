export interface User {
  id: string
  username: string
  createdAt: number
  updatedAt: number
}

export interface AuthState {
  isAuthenticated: boolean
  user: User | null
  token: string | null
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterData {
  username: string
  password: string
  confirmPassword: string
}