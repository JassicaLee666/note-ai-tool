import { Notebook } from '../types'

interface Props {
  notebooks: Notebook[]
  activeId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, newTitle: string) => void
  onShowChapters: (id: string) => void
  onContextMenu?: (e: React.MouseEvent, id: string) => void
}

const NotebookList = ({ notebooks, activeId, onSelect, onShowChapters, onContextMenu }: Props) => {
  const handleClick = (notebookId: string) => {
    onSelect(notebookId)
    onShowChapters(notebookId)
  }

  return (
    <div className="list-container">
      {notebooks.map(notebook => (
        <div
          key={notebook.id}
          className={`list-item ${activeId === notebook.id ? 'active' : ''}`}
          onClick={() => handleClick(notebook.id)}
          onContextMenu={(e) => onContextMenu?.(e, notebook.id)}
        >
          <span className="item-title">{notebook.title}</span>
        </div>
      ))}
      {notebooks.length === 0 && (
        <div className="empty-list">点击 + 创建笔记本</div>
      )}
    </div>
  )
}

export default NotebookList
