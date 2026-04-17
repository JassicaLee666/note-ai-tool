export interface Page {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
}

export interface Chapter {
  id: string
  title: string
  pages: Page[]
  createdAt: number
  updatedAt: number
}

export interface Notebook {
  id: string
  title: string
  color: string
  chapters: Chapter[]
  createdAt: number
  updatedAt: number
}

export interface AppState {
  notebooks: Notebook[]
  activeNotebookId: string | null
  activeChapterId: string | null
  activePageId: string | null
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface User {
  id: string
  username: string
  email: string
  password: string
  createdAt: number
  updatedAt: number
}