import { Notebook } from '../types'

// 生成用户特定的存储键
const getUserStorageKey = (userId: string): string => {
  return `note-ai-tool-data-${userId}`
}

// 获取当前用户ID（从认证状态中获取）
const getCurrentUserId = (): string | null => {
  const authData = localStorage.getItem('note-ai-tool-auth')
  if (!authData) return null
  
  try {
    const { user } = JSON.parse(authData)
    return user?.id || null
  } catch {
    return null
  }
}

export const StorageService = {
  // 获取当前用户的所有笔记本
  getAllNotebooks: (): Notebook[] => {
    const userId = getCurrentUserId()
    if (!userId) return []
    
    const storageKey = getUserStorageKey(userId)
    const data = localStorage.getItem(storageKey)
    if (!data) return []
    
    try {
      return JSON.parse(data)
    } catch {
      return []
    }
  },

  // 保存当前用户的笔记本
  saveNotebooks: (notebooks: Notebook[]): void => {
    const userId = getCurrentUserId()
    if (!userId) return
    
    const storageKey = getUserStorageKey(userId)
    localStorage.setItem(storageKey, JSON.stringify(notebooks))
  },

  // 添加笔记本到当前用户
  addNotebook: (notebook: Notebook): void => {
    const notebooks = StorageService.getAllNotebooks()
    notebooks.push(notebook)
    StorageService.saveNotebooks(notebooks)
  },

  // 更新当前用户的笔记本
  updateNotebook: (updatedNotebook: Notebook): void => {
    const notebooks = StorageService.getAllNotebooks()
    const index = notebooks.findIndex(n => n.id === updatedNotebook.id)
    if (index !== -1) {
      notebooks[index] = updatedNotebook
      StorageService.saveNotebooks(notebooks)
    }
  },

  // 删除当前用户的笔记本
  deleteNotebook: (notebookId: string): void => {
    const notebooks = StorageService.getAllNotebooks()
    const filtered = notebooks.filter(n => n.id !== notebookId)
    StorageService.saveNotebooks(filtered)
  },

  // 获取当前用户的特定笔记本
  getNotebook: (notebookId: string): Notebook | undefined => {
    const notebooks = StorageService.getAllNotebooks()
    return notebooks.find(n => n.id === notebookId)
  },

  // 为新用户初始化数据（可选）
  initializeUserData: (userId: string): void => {
    const storageKey = getUserStorageKey(userId)
    const existingData = localStorage.getItem(storageKey)
    
    if (!existingData) {
      // 为新用户创建空的数据数组
      localStorage.setItem(storageKey, JSON.stringify([]))
    }
  }
}