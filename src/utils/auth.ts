import { User, LoginCredentials, RegisterData } from '../types/user'
import { generateId } from './id'
import { StorageService } from './storage'

const USER_STORAGE_KEY = 'note-ai-tool-users'
const AUTH_STORAGE_KEY = 'note-ai-tool-auth'

export const AuthService = {
  // 获取所有用户
  getAllUsers: (): User[] => {
    const data = localStorage.getItem(USER_STORAGE_KEY)
    if (!data) return []
    try {
      return JSON.parse(data)
    } catch {
      return []
    }
  },

  // 保存用户列表
  saveUsers: (users: User[]): void => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users))
  },

  // 注册新用户
  register: async (registerData: RegisterData): Promise<{ success: boolean; message: string; user?: User }> => {
    const { username, email, password, confirmPassword } = registerData

    // 验证输入
    if (!username || !email || !password) {
      return { success: false, message: '请填写所有必填字段' }
    }

    if (password !== confirmPassword) {
      return { success: false, message: '密码确认不匹配' }
    }

    if (password.length < 6) {
      return { success: false, message: '密码长度至少6位' }
    }

    const users = AuthService.getAllUsers()

    // 检查用户名是否已存在
    if (users.find(user => user.username === username)) {
      return { success: false, message: '用户名已存在' }
    }

    // 检查邮箱是否已存在
    if (users.find(user => user.email === email)) {
      return { success: false, message: '邮箱已存在' }
    }

    // 创建新用户
    const newUser: User = {
      id: generateId(),
      username,
      email,
      password, // 注意：实际应用中应该使用哈希
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    users.push(newUser)
    AuthService.saveUsers(users)

    // 为新用户初始化数据存储空间
    StorageService.initializeUserData(newUser.id)

    return { 
      success: true, 
      message: '注册成功',
      user: newUser
    }
  },

  // 用户登录
  login: async (credentials: LoginCredentials): Promise<{ success: boolean; message: string; user?: User; token?: string }> => {
    const { username, password } = credentials

    if (!username || !password) {
      return { success: false, message: '请输入用户名和密码' }
    }

    const users = AuthService.getAllUsers()
    const user = users.find(u => u.username === username && u.password === password)

    if (!user) {
      return { success: false, message: '用户名或密码错误' }
    }

    // 生成简单token（实际应用中应该使用JWT）
    const token = btoa(JSON.stringify({ userId: user.id, timestamp: Date.now() }))

    // 保存认证信息
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
      isAuthenticated: true,
      user,
      token
    }))

    return {
      success: true,
      message: '登录成功',
      user,
      token
    }
  },

  // 用户登出
  logout: (): void => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  },

  // 检查当前认证状态
  checkAuth: (): { isAuthenticated: boolean; user: User | null } => {
    const authData = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!authData) {
      return { isAuthenticated: false, user: null }
    }

    try {
      const { isAuthenticated, user } = JSON.parse(authData)
      return { isAuthenticated, user }
    } catch {
      return { isAuthenticated: false, user: null }
    }
  },

  // 获取当前用户
  getCurrentUser: (): User | null => {
    const authData = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!authData) return null

    try {
      const { user } = JSON.parse(authData)
      return user
    } catch {
      return null
    }
  }
}