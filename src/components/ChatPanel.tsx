import { useState, useRef } from 'react'
import { ChatMessage, Notebook } from '../types'
import { generateId } from '../utils/id'

interface Props {
  getAllContent: () => string
  notebooks: Notebook[]
}

const ChatPanel = ({ getAllContent, notebooks }: Props) => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  
  // 模型配置
  const [modelType, setModelType] = useState<'openai' | 'ollama'>('ollama')
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434')
  const [ollamaModel, setOllamaModel] = useState('deepseek-r1:8b')
  
  // 节流机制：记录最后一次请求时间
  const lastRequestTimeRef = useRef(0)
  const requestCountRef = useRef(0)
  
  // 存储选中的数据源
  const [selectedNotebooks, setSelectedNotebooks] = useState<Set<string>>(new Set(
    notebooks.map(n => n.id)
  ))
  const [selectedChapters, setSelectedChapters] = useState<Set<string>>(new Set())
  const [selectedPages, setSelectedPages] = useState<Set<string>>(new Set())
  
  // 展开状态
  const [expandedNotebooks, setExpandedNotebooks] = useState<Set<string>>(new Set())
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set())

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    // 节流检查：防止过于频繁的请求
    const now = Date.now()
    const timeSinceLastRequest = now - lastRequestTimeRef.current
    
    // 如果距离上次请求不足3秒，提示用户等待
    if (timeSinceLastRequest < 3000) {
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '请求过于频繁，请等待3秒后再试。',
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, errorMessage])
      return
    }

    // 检查配置是否完整
    if (modelType === 'openai' && !apiKey.trim()) {
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '请先在设置中配置您的OpenAI API密钥。',
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, errorMessage])
      setShowSettings(true) // 自动打开设置面板
      return
    }
    
    if (modelType === 'ollama' && !ollamaUrl.trim()) {
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: '请先在设置中配置Ollama服务器地址。',
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, errorMessage])
      setShowSettings(true)
      return
    }

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)
    
    // 更新请求时间
    lastRequestTimeRef.current = now
    requestCountRef.current += 1

    try {
      const context = getSelectedContent()
      const systemPrompt = `你是一个笔记助手。以下是用户的笔记内容，请基于这些内容回答用户的问题：\n\n${context}`

      let response: Response
      
      if (modelType === 'openai') {
        // OpenAI API调用
        response = await fetchWithRetry('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: input }
            ],
            temperature: 0.7
          })
        })
      } else {
        // Ollama API调用
        response = await fetchWithRetry(`${ollamaUrl}/api/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: ollamaModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: input }
            ],
            stream: false,
            options: {
              temperature: 0.7
            }
          })
        })
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        let errorMessage = 'API请求失败'
        
        if (response.status === 401) {
          errorMessage = '🔑 API密钥无效或已过期。请检查：\n• 密钥格式是否正确（以sk-开头）\n• 密钥是否在OpenAI平台有效\n• 账户是否有足够的余额'
        } else if (response.status === 429) {
          errorMessage = '⏰ API请求频率过高。解决方案：\n• 免费账户：等待1-2分钟后重试（3次/分钟限制）\n• 付费账户：升级套餐提高限制\n• 系统已自动重试，请稍等'
        } else if (response.status === 403) {
          errorMessage = '🚫 API访问权限受限。请检查：\n• 账户是否被限制\n• API密钥权限是否正确\n• 是否在支持的地区使用'
        }
        
        throw new Error(errorMessage)
      }

      const data = await response.json()
      
      let assistantContent: string
      if (modelType === 'openai') {
        assistantContent = data.choices[0].message.content
      } else {
        // Ollama响应格式
        assistantContent = data.message?.content || '抱歉，模型没有返回有效响应。'
      }
      
      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: assistantContent,
        timestamp: Date.now()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: error instanceof Error ? error.message : '抱歉，发生了未知错误。请检查API配置和网络连接。',
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  // 带重试机制的fetch函数
  const fetchWithRetry = async (url: string, options: RequestInit, retries = 3, delay = 2000): Promise<Response> => {
    try {
      const response = await fetch(url, options)
      
      // 如果是429错误（频率限制），自动重试
      if (response.status === 429 && retries > 0) {
        console.log(`API频率限制，等待${delay}ms后重试，剩余重试次数：${retries}`)
        await new Promise(resolve => setTimeout(resolve, delay))
        return fetchWithRetry(url, options, retries - 1, delay * 2) // 指数退避
      }
      
      return response
    } catch (error) {
      if (retries > 0) {
        console.log(`请求失败，等待${delay}ms后重试，剩余重试次数：${retries}`)
        await new Promise(resolve => setTimeout(resolve, delay))
        return fetchWithRetry(url, options, retries - 1, delay * 2)
      }
      throw error
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // 获取选中内容
  const getSelectedContent = (): string => {
    return notebooks
      .filter(n => selectedNotebooks.has(n.id))
      .flatMap(n => n.chapters)
      .filter(c => selectedChapters.size === 0 || selectedChapters.has(c.id))
      .flatMap(c => c.pages)
      .filter(p => selectedPages.size === 0 || selectedPages.has(p.id))
      .map(p => `${p.title}\n${p.content}`)
      .join('\n\n')
  }

  // 处理笔记本选择
  const handleNotebookToggle = (notebookId: string) => {
    const newSelected = new Set(selectedNotebooks)
    if (newSelected.has(notebookId)) {
      newSelected.delete(notebookId)
    } else {
      newSelected.add(notebookId)
    }
    setSelectedNotebooks(newSelected)
  }

  // 处理章节选择
  const handleChapterToggle = (chapterId: string) => {
    const newSelected = new Set(selectedChapters)
    if (newSelected.has(chapterId)) {
      newSelected.delete(chapterId)
    } else {
      newSelected.add(chapterId)
    }
    setSelectedChapters(newSelected)
  }

  // 处理页面选择
  const handlePageToggle = (pageId: string) => {
    const newSelected = new Set(selectedPages)
    if (newSelected.has(pageId)) {
      newSelected.delete(pageId)
    } else {
      newSelected.add(pageId)
    }
    setSelectedPages(newSelected)
  }

  // 处理笔记本展开/折叠
  const handleNotebookExpand = (notebookId: string) => {
    const newExpanded = new Set(expandedNotebooks)
    if (newExpanded.has(notebookId)) {
      newExpanded.delete(notebookId)
    } else {
      newExpanded.add(notebookId)
    }
    setExpandedNotebooks(newExpanded)
  }

  // 处理章节展开/折叠
  const handleChapterExpand = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters)
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId)
    } else {
      newExpanded.add(chapterId)
    }
    setExpandedChapters(newExpanded)
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h3>AI对话</h3>
        <button className="settings-btn" onClick={() => setShowSettings(!showSettings)}>
          设置
        </button>
      </div>

      {showSettings && (
        <div className="chat-settings">
          <div className="model-selector">
            <label>
              模型类型:
              <select value={modelType} onChange={(e) => setModelType(e.target.value as 'openai' | 'ollama')}>
                <option value="ollama">Ollama (本地部署)</option>
                <option value="openai">OpenAI (云端)</option>
              </select>
            </label>
          </div>

          {modelType === 'openai' && (
            <label>
              OpenAI API Key:
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="输入你的OpenAI API Key"
              />
            </label>
          )}

          {modelType === 'ollama' && (
            <>
              <label>
                Ollama服务器地址:
                <input
                  type="text"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  placeholder="http://localhost:11434"
                />
              </label>
              <label>
                模型名称:
                <input
                  type="text"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  placeholder="deepseek-r1:8b"
                />
              </label>
            </>
          )}
          
          <div className="data-source-selector">
            <h4>选择数据源</h4>
            
            {notebooks.map(notebook => (
              <div key={notebook.id} className="source-group">
                <div className="source-group-header">
                  <input
                    type="checkbox"
                    id={`notebook-${notebook.id}`}
                    checked={selectedNotebooks.has(notebook.id)}
                    onChange={() => handleNotebookToggle(notebook.id)}
                  />
                  <label htmlFor={`notebook-${notebook.id}`}>{notebook.title}</label>
                  <button 
                    className="expand-btn"
                    onClick={() => handleNotebookExpand(notebook.id)}
                  >
                    {expandedNotebooks.has(notebook.id) ? '▼' : '▶'}
                  </button>
                </div>
                
                {expandedNotebooks.has(notebook.id) && (
                  <div className="source-children">
                    {notebook.chapters.map(chapter => (
                      <div key={chapter.id} className="source-group">
                        <div className="source-group-header">
                          <input
                            type="checkbox"
                            id={`chapter-${chapter.id}`}
                            checked={selectedChapters.has(chapter.id)}
                            onChange={() => handleChapterToggle(chapter.id)}
                          />
                          <label htmlFor={`chapter-${chapter.id}`}>{chapter.title}</label>
                          <button 
                            className="expand-btn"
                            onClick={() => handleChapterExpand(chapter.id)}
                          >
                            {expandedChapters.has(chapter.id) ? '▼' : '▶'}
                          </button>
                        </div>
                        
                        {expandedChapters.has(chapter.id) && (
                          <div className="source-children">
                            {chapter.pages.map(page => (
                              <div key={page.id} className="source-item">
                                <input
                                  type="checkbox"
                                  id={`page-${page.id}`}
                                  checked={selectedPages.has(page.id)}
                                  onChange={() => handlePageToggle(page.id)}
                                />
                                <label htmlFor={`page-${page.id}`}>{page.title}</label>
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
          </div>
          
          <p className="hint">笔记内容将作为上下文发送给AI</p>
        </div>
      )}

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-empty">
            <p>开始与AI对话，基于你的笔记内容</p>
            <p className="stats">共 {notebooks.length} 个笔记本</p>
          </div>
        )}
        {messages.map(msg => (
          <div key={msg.id} className={`chat-message ${msg.role}`}>
            <div className="message-role">{msg.role === 'user' ? '你' : 'AI'}</div>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
        {loading && (
          <div className="chat-message assistant loading">
            <div className="message-content">思考中...</div>
          </div>
        )}
      </div>

      <div className="chat-input">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="输入问题..."
          rows={2}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}>
          发送
        </button>
      </div>
    </div>
  )
}

export default ChatPanel