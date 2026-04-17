export interface User {
  id: string
  username: string
  email: string
  password: string // 注意：实际应用中应该存储哈希值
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
  email: string
  password: string
  confirmPassword: string
}