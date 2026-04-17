import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'
import { Notebook, Chapter, Page, ChatMessage, User } from './types'
import { StorageService } from './utils/storage'
import { generateId } from './utils/id'
import { exportToWord, exportToPdf, exportAllToWord, exportAllToPdf } from './utils/export'
import { AuthService } from './utils/auth'
import NotebookList from './components/NotebookList'
import ChapterList from './components/ChapterList'
import PageList from './components/PageList'
import PageEditor from './components/PageEditor'
import ChatPanel from './components/ChatPanel'
import Login from './components/Login'
import Register from './components/Register'

function App() {
  // 认证状态
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [authView, setAuthView] = useState<'login' | 'register'>('login')
  
  const [notebooks, setNotebooks] = useState<Notebook[]>([])
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null)
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null)
  const [activePageId, setActivePageId] = useState<string | null>(null)
  const [showChat, setShowChat] = useState(false)
  
  // 侧边栏宽度状态
  const [notebookSidebarWidth, setNotebookSidebarWidth] = useState(220)
  const [chapterSidebarWidth, setChapterSidebarWidth] = useState(240)
  const [pageSidebarWidth, setPageSidebarWidth] = useState(260)
  const [chatPanelWidth, setChatPanelWidth] = useState(400)
  
  // 折叠状态
  const [notebookCollapsed, setNotebookCollapsed] = useState(false)
  const [chapterCollapsed, setChapterCollapsed] = useState(false)
  const [pageCollapsed, setPageCollapsed] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [showPartialExport, setShowPartialExport] = useState(false)
  const [partialExportType, setPartialExportType] = useState<'word' | 'pdf' | null>(null)
  const [selectedNotebooks, setSelectedNotebooks] = useState<Set<string>>(new Set())
  const [selectedChapters, setSelectedChapters] = useState<Set<string>>(new Set())
  const [selectedPages, setSelectedPages] = useState<Set<string>>(new Set())
  const [expandedNotebooks, setExpandedNotebooks] = useState<Set<string>>(new Set())
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set())
  
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    type: 'notebook' | 'chapter' | 'page' | null;
    id: string | null;
  }>({ visible: false, x: 0, y: 0, type: null, id: null })
  
  const [editingId, setEditingId] = useState<{
    type: 'notebook' | 'chapter' | 'page' | null;
    id: string | null;
  }>({ type: null, id: null })
  const [editingTitle, setEditingTitle] = useState('')
  
  const draggingRef = useRef<string | null>(null)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)
  const [dragging, setDragging] = useState<string | null>(null)

  const closeContextMenu = () => {
    setContextMenu(prev => ({ ...prev, visible: false }))
  }

  const menuOpenTimeRef = useRef(0)

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (!contextMenu.visible) return
      
      if (Date.now() - menuOpenTimeRef.current < 150) return
      
      if (e.button !== 0) return

      const menuElement = document.querySelector('.context-menu')
      const modalElement = document.querySelector('.inline-edit-modal')
      
      if (menuElement && menuElement.contains(e.target as Node)) return
      if (modalElement && modalElement.contains(e.target as Node)) return
      
      closeContextMenu()
    }

    document.addEventListener('mousedown', handleMouseDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [contextMenu.visible])

  // 检查认证状态
  useEffect(() => {
    const authState = AuthService.checkAuth()
    setIsAuthenticated(authState.isAuthenticated)
    setCurrentUser(authState.user)
    
    if (authState.isAuthenticated) {
      const data = StorageService.getAllNotebooks()
      setNotebooks(data)
    }
  }, [])

  // 响应式侧边栏宽度调整
  useEffect(() => {
    const handleResize = () => {
      const windowWidth = window.innerWidth
      if (windowWidth < 768) {
        setNotebookSidebarWidth(180)
        setChapterSidebarWidth(180)
        setPageSidebarWidth(180)
        setChatPanelWidth(300)
      } else if (windowWidth < 992) {
        setNotebookSidebarWidth(180)
        setChapterSidebarWidth(200)
        setPageSidebarWidth(220)
        setChatPanelWidth(300)
      } else if (windowWidth < 1200) {
        setNotebookSidebarWidth(200)
        setChapterSidebarWidth(220)
        setPageSidebarWidth(240)
        setChatPanelWidth(350)
      } else {
        setNotebookSidebarWidth(220)
        setChapterSidebarWidth(240)
        setPageSidebarWidth(260)
        setChatPanelWidth(380)
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // 认证相关函数
  const handleLoginSuccess = () => {
    const authState = AuthService.checkAuth()
    setIsAuthenticated(authState.isAuthenticated)
    setCurrentUser(authState.user)
    
    // 加载用户数据
    const data = StorageService.getAllNotebooks()
    setNotebooks(data)
  }

  const handleLogout = () => {
    AuthService.logout()
    setIsAuthenticated(false)
    setCurrentUser(null)
    setNotebooks([])
    setActiveNotebookId(null)
    setActiveChapterId(null)
    setActivePageId(null)
  }

  const switchToRegister = () => setAuthView('register')
  const switchToLogin = () => setAuthView('login')

  const saveToStorage = (updatedNotebooks: Notebook[]) => {
    setNotebooks(updatedNotebooks)
    StorageService.saveNotebooks(updatedNotebooks)
  }

  const addNotebook = () => {
    const newNotebook: Notebook = {
      id: generateId(),
      title: '未命名笔记本',
      color: '#a8a5a0',
      chapters: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    const updated = [...notebooks, newNotebook]
    saveToStorage(updated)
    setActiveNotebookId(newNotebook.id)
  }

  const deleteNotebook = (notebookId: string) => {
    if (!confirm('确定要删除这个笔记本吗？')) return
    const updated = notebooks.filter(n => n.id !== notebookId)
    saveToStorage(updated)
    if (activeNotebookId === notebookId) {
      setActiveNotebookId(null)
      setActiveChapterId(null)
      setActivePageId(null)
    }
  }

  const renameNotebook = (notebookId: string, newTitle: string) => {
    const updated = notebooks.map(n => {
      if (n.id === notebookId) {
        return { ...n, title: newTitle, updatedAt: Date.now() }
      }
      return n
    })
    saveToStorage(updated)
  }

  const addChapter = () => {
    if (!activeNotebookId) return
    const newChapter: Chapter = {
      id: generateId(),
      title: '未命名章节',
      pages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    const updated = notebooks.map(n => {
      if (n.id === activeNotebookId) {
        return { ...n, chapters: [...n.chapters, newChapter], updatedAt: Date.now() }
      }
      return n
    })
    saveToStorage(updated)
    setActiveChapterId(newChapter.id)
  }

  const deleteChapter = (chapterId: string) => {
    if (!activeNotebookId) return
    if (!confirm('确定要删除这个章节吗？')) return
    const updated = notebooks.map(n => {
      if (n.id === activeNotebookId) {
        return {
          ...n,
          chapters: n.chapters.filter(c => c.id !== chapterId),
          updatedAt: Date.now()
        }
      }
      return n
    })
    saveToStorage(updated)
    if (activeChapterId === chapterId) {
      setActiveChapterId(null)
      setActivePageId(null)
    }
  }

  const renameChapter = (chapterId: string, newTitle: string) => {
    if (!activeNotebookId) return
    const updated = notebooks.map(n => {
      if (n.id === activeNotebookId) {
        return {
          ...n,
          chapters: n.chapters.map(c => {
            if (c.id === chapterId) {
              return { ...c, title: newTitle, updatedAt: Date.now() }
            }
            return c
          }),
          updatedAt: Date.now()
        }
      }
      return n
    })
    saveToStorage(updated)
  }

  const addPage = () => {
    if (!activeNotebookId || !activeChapterId) return
    const newPage: Page = {
      id: generateId(),
      title: '未命名页面',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    const updated = notebooks.map(n => {
      if (n.id === activeNotebookId) {
        return {
          ...n,
          chapters: n.chapters.map(c => {
            if (c.id === activeChapterId) {
              return { ...c, pages: [...c.pages, newPage], updatedAt: Date.now() }
            }
            return c
          }),
          updatedAt: Date.now()
        }
      }
      return n
    })
    saveToStorage(updated)
    setActivePageId(newPage.id)
  }

  const deletePage = (pageId: string) => {
    if (!activeNotebookId || !activeChapterId) return
    if (!confirm('确定要删除这个页面吗？')) return
    const updated = notebooks.map(n => {
      if (n.id === activeNotebookId) {
        return {
          ...n,
          chapters: n.chapters.map(c => {
            if (c.id === activeChapterId) {
              return { ...c, pages: c.pages.filter(p => p.id !== pageId), updatedAt: Date.now() }
            }
            return c
          }),
          updatedAt: Date.now()
        }
      }
      return n
    })
    saveToStorage(updated)
    if (activePageId === pageId) {
      setActivePageId(null)
    }
  }

  const renamePage = (pageId: string, newTitle: string) => {
    if (!activeNotebookId || !activeChapterId) return
    const updated = notebooks.map(n => {
      if (n.id === activeNotebookId) {
        return {
          ...n,
          chapters: n.chapters.map(c => {
            if (c.id === activeChapterId) {
              return {
                ...c,
                pages: c.pages.map(p => {
                  if (p.id === pageId) {
                    return { ...p, title: newTitle, updatedAt: Date.now() }
                  }
                  return p
                }),
                updatedAt: Date.now()
              }
            }
            return c
          }),
          updatedAt: Date.now()
        }
      }
      return n
    })
    saveToStorage(updated)
  }

  const handleShowChapters = (notebookId: string) => {
    setActiveNotebookId(notebookId)
    setChapterCollapsed(false)
  }

  const handleShowPages = (chapterId: string) => {
    setActiveChapterId(chapterId)
    setPageCollapsed(false)
  }

  const updatePageContent = (pageId: string, content: string) => {
    if (!activeNotebookId || !activeChapterId) return
    const updated = notebooks.map(n => {
      if (n.id === activeNotebookId) {
        return {
          ...n,
          chapters: n.chapters.map(c => {
            if (c.id === activeChapterId) {
              return {
                ...c,
                pages: c.pages.map(p => {
                  if (p.id === pageId) {
                    return { ...p, content, updatedAt: Date.now() }
                  }
                  return p
                }),
                updatedAt: Date.now()
              }
            }
            return c
          }),
          updatedAt: Date.now()
        }
      }
      return n
    })
    saveToStorage(updated)
  }

  const handleMouseDown = useCallback((e: React.MouseEvent, sidebar: string, currentWidth: number) => {
    e.preventDefault()
    draggingRef.current = sidebar
    startXRef.current = e.clientX
    startWidthRef.current = currentWidth
    setDragging(sidebar)

    const onMouseMove = (ev: MouseEvent) => {
      if (!draggingRef.current) return

      const deltaX = ev.clientX - startXRef.current
      let newWidth = startWidthRef.current

      switch (draggingRef.current) {
        case 'notebook':
          newWidth = Math.max(38, Math.min(350, startWidthRef.current + deltaX))
          setNotebookSidebarWidth(newWidth)
          break
        case 'chapter':
          newWidth = Math.max(38, Math.min(400, startWidthRef.current + deltaX))
          setChapterSidebarWidth(newWidth)
          break
        case 'page':
          newWidth = Math.max(38, Math.min(450, startWidthRef.current + deltaX))
          setPageSidebarWidth(newWidth)
          break
        case 'chat':
          newWidth = Math.max(280, Math.min(800, startWidthRef.current - deltaX))
          setChatPanelWidth(newWidth)
          break
      }
    }

    const onMouseUp = () => {
      draggingRef.current = null
      setDragging(null)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }, [])

  const handleContextMenu = (e: React.MouseEvent, type: 'notebook' | 'chapter' | 'page', id: string) => {
    e.preventDefault()
    e.stopPropagation()
    menuOpenTimeRef.current = Date.now()
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      type,
      id
    })
  }

  const startEditing = (type: 'notebook' | 'chapter' | 'page', id: string, currentTitle: string) => {
    setEditingId({ type, id })
    setEditingTitle(currentTitle)
    closeContextMenu()
  }

  const submitEdit = () => {
    if (!editingId.type || !editingId.id) return
    
    if (editingTitle.trim() === '') {
      setEditingId({ type: null, id: null })
      setEditingTitle('')
      return
    }

    if (editingId.type === 'notebook') {
      renameNotebook(editingId.id, editingTitle.trim())
    } else if (editingId.type === 'chapter') {
      renameChapter(editingId.id, editingTitle.trim())
    } else if (editingId.type === 'page') {
      renamePage(editingId.id, editingTitle.trim())
    }
    
    setEditingId({ type: null, id: null })
    setEditingTitle('')
  }

  const handleContextDelete = () => {
    if (!contextMenu.type || !contextMenu.id) return
    
    if (contextMenu.type === 'notebook') {
      deleteNotebook(contextMenu.id)
    } else if (contextMenu.type === 'chapter') {
      deleteChapter(contextMenu.id)
    } else if (contextMenu.type === 'page') {
      deletePage(contextMenu.id)
    }
    
    setContextMenu({ ...contextMenu, visible: false })
  }

  const activeNotebook = notebooks.find(n => n.id === activeNotebookId) || null
  const activeChapter = activeNotebook?.chapters.find(c => c.id === activeChapterId) || null
  const activePage = activeChapter?.pages.find(p => p.id === activePageId) || null

  const getAllContent = (): string => {
    return notebooks
      .flatMap(n => n.chapters)
      .flatMap(c => c.pages)
      .map(p => `${p.title}\n${p.content}`)
      .join('\n\n')
  }

  const exportToText = () => {
    const content = getAllContent()
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `笔记_${new Date().toLocaleDateString()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToMarkdown = () => {
    let mdContent = ''
    notebooks.forEach(notebook => {
      mdContent += `# ${notebook.title}\n\n`
      notebook.chapters.forEach(chapter => {
        mdContent += `## ${chapter.title}\n\n`
        chapter.pages.forEach(page => {
          mdContent += `### ${page.title}\n\n${page.content}\n\n`
        })
      })
    })
    const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `笔记_${new Date().toLocaleDateString()}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExport = (format: 'word' | 'pdf', scope: 'all' | 'notebook' | 'chapter' | 'page') => {
    if (format === 'word') {
      if (scope === 'all') {
        exportAllToWord(notebooks)
      } else if (scope === 'notebook' && activeNotebook) {
        exportToWord(activeNotebook)
      } else if (scope === 'chapter' && activeNotebook && activeChapter) {
        const tempNotebook: Notebook = {
          ...activeNotebook,
          chapters: [activeChapter]
        }
        exportToWord(tempNotebook)
      } else if (scope === 'page' && activeNotebook && activeChapter && activePage) {
        const tempChapter: Chapter = {
          ...activeChapter,
          pages: [activePage]
        }
        const tempNotebook: Notebook = {
          ...activeNotebook,
          chapters: [tempChapter]
        }
        exportToWord(tempNotebook)
      }
    } else if (format === 'pdf') {
      if (scope === 'all') {
        exportAllToPdf(notebooks)
      } else if (scope === 'notebook' && activeNotebook) {
        exportToPdf(activeNotebook)
      } else if (scope === 'chapter' && activeNotebook && activeChapter) {
        const tempNotebook: Notebook = {
          ...activeNotebook,
          chapters: [activeChapter]
        }
        exportToPdf(tempNotebook)
      } else if (scope === 'page' && activeNotebook && activeChapter && activePage) {
        const tempChapter: Chapter = {
          ...activeChapter,
          pages: [activePage]
        }
        const tempNotebook: Notebook = {
          ...activeNotebook,
          chapters: [tempChapter]
        }
        exportToPdf(tempNotebook)
      }
    }
    setShowExportMenu(false)
  }

  const toggleNotebookExpansion = (notebookId: string) => {
    const newExpanded = new Set(expandedNotebooks)
    if (newExpanded.has(notebookId)) {
      newExpanded.delete(notebookId)
    } else {
      newExpanded.add(notebookId)
    }
    setExpandedNotebooks(newExpanded)
  }

  const toggleChapterExpansion = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters)
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId)
    } else {
      newExpanded.add(chapterId)
    }
    setExpandedChapters(newExpanded)
  }

  const toggleNotebookSelection = (notebookId: string) => {
    const newSelected = new Set(selectedNotebooks)
    if (newSelected.has(notebookId)) {
      newSelected.delete(notebookId)
    } else {
      newSelected.add(notebookId)
    }
    setSelectedNotebooks(newSelected)
  }

  const toggleChapterSelection = (chapterId: string) => {
    const newSelected = new Set(selectedChapters)
    if (newSelected.has(chapterId)) {
      newSelected.delete(chapterId)
    } else {
      newSelected.add(chapterId)
    }
    setSelectedChapters(newSelected)
  }

  const togglePageSelection = (pageId: string) => {
    const newSelected = new Set(selectedPages)
    if (newSelected.has(pageId)) {
      newSelected.delete(pageId)
    } else {
      newSelected.add(pageId)
    }
    setSelectedPages(newSelected)
  }

  const handlePartialExport = (format: 'word' | 'pdf') => {
    const selectedNotebooksList = notebooks.filter(n => selectedNotebooks.has(n.id))
    const exportNotebooks = selectedNotebooksList.map(notebook => ({
      ...notebook,
      chapters: notebook.chapters.filter(c => selectedChapters.has(c.id)).map(chapter => ({
        ...chapter,
        pages: chapter.pages.filter(p => selectedPages.has(p.id))
      }))
    })).filter(n => n.chapters.length > 0)

    if (exportNotebooks.length === 0) {
      alert('请至少选择一个页面进行导出')
      return
    }

    if (format === 'word') {
      exportAllToWord(exportNotebooks)
    } else {
      exportAllToPdf(exportNotebooks)
    }
    setShowPartialExport(false)
    setShowExportMenu(false)
  }

  // 未认证状态显示登录/注册界面
  if (!isAuthenticated) {
    return (
      <div className="auth-container" style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        {authView === 'login' ? (
          <Login 
            onSuccess={handleLoginSuccess}
            onSwitchToRegister={switchToRegister}
          />
        ) : (
          <Register 
            onSuccess={handleLoginSuccess}
            onSwitchToLogin={switchToLogin}
          />
        )}
      </div>
    )
  }

  return (
    <div className="app-container">
      <div className="toolbar">
        <div className="toolbar-left">
          <h1 className="app-title">笔记AI工具</h1>
          <span className="user-info" style={{
            marginLeft: '1rem',
            fontSize: '0.9rem',
            color: '#666'
          }}>
            欢迎，{currentUser?.username}
          </span>
        </div>
        <div className="toolbar-right">
          <button 
            className="logout-btn"
            onClick={handleLogout}
            style={{
              padding: '0.5rem 1rem',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            退出登录
          </button>
          <div className="export-menu">
            <button 
              className="export-toggle" 
              onClick={() => setShowExportMenu(!showExportMenu)}
            >
              导出 ▼
            </button>
            {showExportMenu && (
              <div className="export-dropdown">
                <div className="export-section">
                  <div className="export-section-title">导出为</div>
                  <button className="export-option" onClick={() => handleExport('word', 'all')}>
                    📄 全部 Word
                  </button>
                  <button className="export-option" onClick={() => handleExport('pdf', 'all')}>
                    📑 全部 PDF
                  </button>
                  <div className="export-section-title">部分导出</div>
                  <div className="partial-export-section">
                    {!showPartialExport ? (
                      <button className="export-option" onClick={() => setShowPartialExport(true)}>
                        选择内容导出 ▼
                      </button>
                    ) : (
                      <div className="partial-export-content">
                        <div className="partial-export-header">
                          <span>选择导出内容</span>
                          <button className="partial-export-back" onClick={() => setShowPartialExport(false)}>
                            ← 返回
                          </button>
                        </div>
                        {notebooks.map(notebook => (
                          <div key={notebook.id} className="export-notebook-item">
                            <div className="export-item-row">
                              <input
                                type="checkbox"
                                checked={selectedNotebooks.has(notebook.id)}
                                onChange={() => toggleNotebookSelection(notebook.id)}
                              />
                              <span
                                className="export-expand-btn"
                                onClick={() => toggleNotebookExpansion(notebook.id)}
                              >
                                {expandedNotebooks.has(notebook.id) ? '▼' : '▶'}
                              </span>
                              <span className="export-item-title">{notebook.title}</span>
                            </div>
                            {expandedNotebooks.has(notebook.id) && (
                              <div className="export-chapters-list">
                                {notebook.chapters.map(chapter => (
                                  <div key={chapter.id} className="export-chapter-item">
                                    <div className="export-item-row">
                                      <input
                                        type="checkbox"
                                        checked={selectedChapters.has(chapter.id)}
                                        onChange={() => toggleChapterSelection(chapter.id)}
                                      />
                                      <span
                                        className="export-expand-btn"
                                        onClick={() => toggleChapterExpansion(chapter.id)}
                                      >
                                        {expandedChapters.has(chapter.id) ? '▼' : '▶'}
                                      </span>
                                      <span className="export-item-title">{chapter.title}</span>
                                    </div>
                                    {expandedChapters.has(chapter.id) && (
                                      <div className="export-pages-list">
                                        {chapter.pages.map(page => (
                                          <div key={page.id} className="export-page-item">
                                            <input
                                              type="checkbox"
                                              checked={selectedPages.has(page.id)}
                                              onChange={() => togglePageSelection(page.id)}
                                            />
                                            <span className="export-item-title">{page.title}</span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                        <div className="partial-export-actions">
                          <button
                            className="export-option"
                            onClick={() => handlePartialExport('word')}
                          >
                            📄 导出 Word
                          </button>
                          <button
                            className="export-option"
                            onClick={() => handlePartialExport('pdf')}
                          >
                            📑 导出 PDF
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          <button className="chat-toggle" onClick={() => setShowChat(!showChat)}>
            {showChat ? '关闭对话' : 'AI对话'}
          </button>
        </div>
      </div>
      <div className="main-layout">
        <div 
          className={`sidebar notebook-sidebar ${notebookCollapsed ? 'collapsed' : ''}`} 
          style={{ width: `${notebookCollapsed ? 30 : notebookSidebarWidth}px` }}
        >
          <div className="sidebar-header">
            {!notebookCollapsed && <h2>笔记本</h2>}
            <button 
              className="collapse-btn" 
              onClick={() => setNotebookCollapsed(!notebookCollapsed)}
            >
              {notebookCollapsed ? '▶' : '◀'}
            </button>
          </div>
          {!notebookCollapsed && (
            <>
              <NotebookList
                notebooks={notebooks}
                activeId={activeNotebookId}
                onSelect={setActiveNotebookId}
                onDelete={deleteNotebook}
                onRename={renameNotebook}
                onShowChapters={handleShowChapters}
                onContextMenu={(e, id) => handleContextMenu(e, 'notebook', id)}
              />
              <div className="add-section">
                <button className="add-btn" onClick={addNotebook}>
                  <span>+</span>
                  <span>添加笔记本</span>
                </button>
              </div>
            </>
          )}
          {!notebookCollapsed && (
            <div 
              className={`sidebar-resizer ${dragging === 'notebook' ? 'active' : ''}`}
              onMouseDown={(e) => handleMouseDown(e, 'notebook', notebookSidebarWidth)}
            />
          )}
        </div>
        {activeNotebook && !chapterCollapsed && (
          <div 
            className="sidebar chapter-sidebar" 
            style={{ width: `${chapterSidebarWidth}px` }}
          >
            <div className="sidebar-header">
              <h2>{activeNotebook.title}</h2>
              <button 
                className="collapse-btn" 
                onClick={() => setChapterCollapsed(true)}
              >
                ◀
              </button>
            </div>
            <ChapterList
              chapters={activeNotebook.chapters}
              activeId={activeChapterId}
              onSelect={setActiveChapterId}
              onDelete={deleteChapter}
              onRename={renameChapter}
              onShowPages={handleShowPages}
              onContextMenu={(e, id) => handleContextMenu(e, 'chapter', id)}
            />
            <div className="add-section">
              <button className="add-btn" onClick={addChapter}>
                <span>+</span>
                <span>添加章节</span>
              </button>
            </div>
            <div 
              className={`sidebar-resizer ${dragging === 'chapter' ? 'active' : ''}`}
              onMouseDown={(e) => handleMouseDown(e, 'chapter', chapterSidebarWidth)}
            />
          </div>
        )}
        {activeChapter && !pageCollapsed && (
          <div 
            className="sidebar page-sidebar" 
            style={{ width: `${pageSidebarWidth}px` }}
          >
            <div className="sidebar-header">
              <h2>页面</h2>
              <button 
                className="collapse-btn" 
                onClick={() => setPageCollapsed(true)}
              >
                ◀
              </button>
            </div>
            <PageList
              pages={activeChapter.pages}
              activeId={activePageId}
              onSelect={setActivePageId}
              onDelete={deletePage}
              onRename={renamePage}
              onContextMenu={(e, id) => handleContextMenu(e, 'page', id)}
            />
            <div className="add-section">
              <button className="add-btn" onClick={addPage}>
                <span>+</span>
                <span>添加页面</span>
              </button>
            </div>
            <div 
              className={`sidebar-resizer ${dragging === 'page' ? 'active' : ''}`}
              onMouseDown={(e) => handleMouseDown(e, 'page', pageSidebarWidth)}
            />
          </div>
        )}
        <div className="main-content">
          {activePage ? (
            <PageEditor
              page={activePage}
              onUpdate={updatePageContent}
            />
          ) : (
            <div className="empty-state">
              <p>选择一个页面或创建新页面开始编辑</p>
            </div>
          )}
        </div>
        {showChat && (
          <div 
            className="chat-panel" 
            style={{ width: `${chatPanelWidth}px` }}
          >
            <div 
              className={`chat-panel-resizer ${dragging === 'chat' ? 'active' : ''}`}
              onMouseDown={(e) => handleMouseDown(e, 'chat', chatPanelWidth)}
            />
            <ChatPanel
              getAllContent={getAllContent}
              notebooks={notebooks}
            />
          </div>
        )}

        {contextMenu.visible && (
          <div
            className="context-menu"
            style={{
              left: contextMenu.x,
              top: contextMenu.y
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="context-menu-item"
              onClick={(e) => {
                e.stopPropagation()
                if (contextMenu.type && contextMenu.id) {
                  const item = contextMenu.type === 'notebook'
                    ? notebooks.find(n => n.id === contextMenu.id)
                    : contextMenu.type === 'chapter'
                    ? activeNotebook?.chapters.find(c => c.id === contextMenu.id)
                    : activeChapter?.pages.find(p => p.id === contextMenu.id)
                  if (item) {
                    startEditing(contextMenu.type, contextMenu.id, 'title' in item ? item.title : '')
                  }
                }
              }}
            >
              ✏️ 重命名
            </div>
            <div
              className="context-menu-item delete"
              onClick={(e) => {
                e.stopPropagation()
                handleContextDelete()
              }}
            >
              🗑️ 删除
            </div>
          </div>
        )}

        {editingId.type && editingId.id && (
          <div
            className="inline-edit-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              left: contextMenu.x,
              top: contextMenu.y,
              background: '#ffffff',
              border: '1px solid #d4d0c8',
              borderRadius: '8px',
              boxShadow: '0 8px 24px rgba(90, 86, 81, 0.15)',
              padding: '1rem',
              zIndex: 1001,
              minWidth: '200px'
            }}
          >
            <input
              type="text"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitEdit()
                if (e.key === 'Escape') {
                  setEditingId({ type: null, id: null })
                  setEditingTitle('')
                }
              }}
              autoFocus
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #d4d0c8',
                borderRadius: '6px',
                fontSize: '0.9rem',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button
                onClick={submitEdit}
                style={{
                  flex: 1,
                  padding: '0.4rem',
                  background: '#e8e5df',
                  border: '1px solid #d4d0c8',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                确定
              </button>
              <button
                onClick={() => {
                  setEditingId({ type: null, id: null })
                  setEditingTitle('')
                }}
                style={{
                  flex: 1,
                  padding: '0.4rem',
                  background: '#ffffff',
                  border: '1px solid #d4d0c8',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App