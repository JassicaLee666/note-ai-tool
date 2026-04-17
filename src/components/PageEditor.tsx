import { useState, useRef, useEffect } from 'react'
import { Page } from '../types'

interface Props {
  page: Page
  onUpdate: (pageId: string, content: string) => void
}

const PageEditor = ({ page, onUpdate }: Props) => {
  const [fontSize, setFontSize] = useState('16px')
  const [fontColor, setFontColor] = useState('#5d5a54')
  const [highlightColor, setHighlightColor] = useState('#fff9c4')
  const [showToolbar, setShowToolbar] = useState(true)
  const [formatBrushActive, setFormatBrushActive] = useState(false)
  const [copiedStyles, setCopiedStyles] = useState<{
    fontSize?: string
    color?: string
    backgroundColor?: string
    fontWeight?: string
    fontStyle?: string
    textDecoration?: string
    fontFamily?: string
    lineHeight?: string
    letterSpacing?: string
    textAlign?: string
    textTransform?: string
    fontVariant?: string
    border?: string
    borderBottom?: string
    borderTop?: string
    borderLeft?: string
    borderRight?: string
    borderRadius?: string
    padding?: string
    margin?: string
    verticalAlign?: string
    textShadow?: string
    boxShadow?: string
    opacity?: string
    display?: string
    position?: string
    top?: string
    left?: string
    right?: string
    bottom?: string
    zIndex?: string
    cursor?: string
    userSelect?: string
    pointerEvents?: string
    overflow?: string
    whiteSpace?: string
    wordWrap?: string
    textOverflow?: string
    direction?: string
    unicodeBidi?: string
    writingMode?: string
    textOrientation?: string
    textCombineUpright?: string
    textEmphasis?: string
    textEmphasisColor?: string
    textEmphasisStyle?: string
    textEmphasisPosition?: string
    textIndent?: string
    wordSpacing?: string
  }>({})
  const editorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = page.content
    }
  }, [page.id])

  const handleContentChange = () => {
    if (editorRef.current) {
      onUpdate(page.id, editorRef.current.innerHTML)
    }
  }

  const execCommand = (command: string, value: string | null = null) => {
    document.execCommand(command, false, value || undefined)
    handleContentChange()
    editorRef.current?.focus()
  }

  const handleFontSize = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value
    setFontSize(size)
    
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) {
      alert('请先选择要调整字号的文本')
      return
    }

    const range = selection.getRangeAt(0)
    
    // 检查是否选择了有效内容
    if (range.toString().trim() === '') {
      alert('请选择有效的文本内容')
      return
    }
    
    try {
      // 使用与格式刷相同的可靠方法
      const selectedText = range.toString()
      const span = document.createElement('span')
      span.style.fontSize = size
      span.textContent = selectedText
      
      // 删除原有内容并插入带字号的文本
      range.deleteContents()
      range.insertNode(span)
      
      handleContentChange()
      
      // 清除选择
      selection.removeAllRanges()
    } catch (error) {
      console.error('调整字号失败:', error)
      alert('调整字号失败，请重试')
    }
  }

  const handleFontColor = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value
    setFontColor(color)
    execCommand('foreColor', color)
  }

  const handleHighlightColor = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value
    setHighlightColor(color)
    execCommand('hiliteColor', color)
  }

  // 格式刷功能
  const copyFormat = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) {
      alert('请先选择要复制格式的文本')
      return
    }

    const range = selection.getRangeAt(0)
    const container = range.commonAncestorContainer
    const element = container.nodeType === 3 ? container.parentElement : container

    if (element && element instanceof HTMLElement) {
      const computedStyle = window.getComputedStyle(element)
      const styles = {
        fontSize: computedStyle.fontSize,
        color: computedStyle.color,
        backgroundColor: computedStyle.backgroundColor,
        fontWeight: computedStyle.fontWeight,
        fontStyle: computedStyle.fontStyle,
        textDecoration: computedStyle.textDecoration,
        fontFamily: computedStyle.fontFamily,
        lineHeight: computedStyle.lineHeight,
        letterSpacing: computedStyle.letterSpacing,
        textAlign: computedStyle.textAlign,
        textTransform: computedStyle.textTransform,
        fontVariant: computedStyle.fontVariant,
        border: computedStyle.border,
        borderBottom: computedStyle.borderBottom,
        borderTop: computedStyle.borderTop,
        borderLeft: computedStyle.borderLeft,
        borderRight: computedStyle.borderRight,
        borderRadius: computedStyle.borderRadius,
        padding: computedStyle.padding,
        margin: computedStyle.margin,
        verticalAlign: computedStyle.verticalAlign,
        textShadow: computedStyle.textShadow,
        boxShadow: computedStyle.boxShadow,
        opacity: computedStyle.opacity,
        display: computedStyle.display,
        position: computedStyle.position,
        top: computedStyle.top,
        left: computedStyle.left,
        right: computedStyle.right,
        bottom: computedStyle.bottom,
        zIndex: computedStyle.zIndex,
        cursor: computedStyle.cursor,
        userSelect: computedStyle.userSelect,
        pointerEvents: computedStyle.pointerEvents,
        overflow: computedStyle.overflow,
        whiteSpace: computedStyle.whiteSpace,
        wordWrap: computedStyle.wordWrap,
        textOverflow: computedStyle.textOverflow,
        direction: computedStyle.direction,
        unicodeBidi: computedStyle.unicodeBidi,
        writingMode: computedStyle.writingMode,
        textOrientation: computedStyle.textOrientation,
        textCombineUpright: computedStyle.textCombineUpright,
        textEmphasis: computedStyle.textEmphasis,
        textEmphasisColor: computedStyle.textEmphasisColor,
        textEmphasisStyle: computedStyle.textEmphasisStyle,
        textEmphasisPosition: computedStyle.textEmphasisPosition,
        textIndent: computedStyle.textIndent,
        wordSpacing: computedStyle.wordSpacing
      }
      
      // 过滤掉默认值和无效值
      const filteredStyles = Object.fromEntries(
        Object.entries(styles).filter(([key, value]) => {
          if (!value || 
              value === 'rgba(0, 0, 0, 0)' || 
              value === 'normal' || 
              value === 'none' ||
              value === 'auto' ||
              value === '0px' ||
              value === '0%' ||
              value === 'static' ||
              value === 'visible' ||
              value === 'clip' ||
              value === 'nowrap' ||
              value === 'ltr' ||
              value === 'horizontal-tb' ||
              value === 'mixed' ||
              value === 'none none' ||
              value === '0px 0px 0px 0px' ||
              value === 'solid' ||
              value === '1' ||
              value === 'text' ||
              value === 'inherit' ||
              value === 'initial' ||
              value === 'unset') return false
          return true
        })
      )
      
      if (Object.keys(filteredStyles).length === 0) {
        alert('所选文本没有可复制的样式')
        return
      }
      
      setCopiedStyles(filteredStyles)
      setFormatBrushActive(true)
      console.log('复制的样式:', filteredStyles)
      alert('格式已复制，请选择要应用格式的文本')
    }
  }

  const applyFormat = () => {
    if (!formatBrushActive || Object.keys(copiedStyles).length === 0) return

    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    
    // 检查是否选择了有效内容
    if (range.toString().trim() === '') return
    
    try {
      // 使用更可靠的方法：删除原有内容并插入带样式的HTML
      const selectedText = range.toString()
      const span = document.createElement('span')
      
      // 应用复制的样式
      Object.entries(copiedStyles).forEach(([key, value]) => {
        if (value) {
          span.style[key as any] = value
        }
      })
      
      span.textContent = selectedText
      
      // 删除原有内容并插入带样式的文本
      range.deleteContents()
      range.insertNode(span)
      
      handleContentChange()
      setFormatBrushActive(false)
      
      // 清除选择
      selection.removeAllRanges()
    } catch (error) {
      console.error('应用格式失败:', error)
      alert('应用格式失败，请尝试选择不同的文本范围')
    }
  }

  const handleContentClick = (e: React.MouseEvent) => {
    if (formatBrushActive) {
      applyFormat()
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const insertCode = () => {
    const code = `<pre style="background: #f5f5f5; border: 1px solid #d1cec7; border-radius: 4px; padding: 10px; overflow-x: auto; margin: 10px 0;"><code style="font-family: 'Courier New', monospace; font-size: 14px;">// 在这里输入代码
console.log('Hello, World!');</code></pre>`
    if (editorRef.current) {
      document.execCommand('insertHTML', false, code)
      handleContentChange()
    }
  }

  return (
    <div className="editor-container">
      <div className="editor-header">
        <h2 className="page-title">{page.title}</h2>
      </div>
      
      {showToolbar && (
        <div className="formatting-toolbar">
          <button className="format-btn" onClick={() => execCommand('bold')} title="加粗">
            <strong>B</strong>
          </button>
          <button className="format-btn" onClick={() => execCommand('underline')} title="下划线">
            <u>U</u>
          </button>
          <div className="toolbar-divider"></div>
          
          {/* 格式刷按钮 */}
          <button 
            className={`format-btn ${formatBrushActive ? 'active' : ''}`} 
            onClick={copyFormat} 
            title="格式刷"
          >
            🖌️
          </button>
          <div className="toolbar-divider"></div>
          
          <select className="format-select" value={fontSize} onChange={handleFontSize} title="字号">
            <option value="12px">12px</option>
            <option value="14px">14px</option>
            <option value="16px">16px</option>
            <option value="18px">18px</option>
            <option value="20px">20px</option>
            <option value="24px">24px</option>
            <option value="28px">28px</option>
            <option value="32px">32px</option>
          </select>
          <div className="toolbar-divider"></div>
          <label className="color-label">
            <span>字色:</span>
            <input type="color" value={fontColor} onChange={handleFontColor} className="color-input" />
          </label>
          <label className="color-label">
            <span>高亮:</span>
            <input type="color" value={highlightColor} onChange={handleHighlightColor} className="color-input" />
          </label>
          <div className="toolbar-divider"></div>
          <button className="format-btn" onClick={insertCode} title="插入代码">
            📝
          </button>
          <div className="toolbar-divider"></div>
          <button className="format-btn" onClick={() => execCommand('insertUnorderedList')} title="无序列表">
            •
          </button>
          <button className="format-btn" onClick={() => execCommand('insertOrderedList')} title="有序列表">
            1.
          </button>
          <button className="format-btn" onClick={() => execCommand('formatBlock', 'h3')} title="标题">
            H
          </button>
        </div>
      )}
      
      <div
        ref={editorRef}
        className="editor-content"
        contentEditable
        onInput={handleContentChange}
        onClick={handleContentClick}
        style={{ cursor: formatBrushActive ? 'copy' : 'text' }}
      />
    </div>
  )
}

export default PageEditor