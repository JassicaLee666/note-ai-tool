import { Chapter } from '../types'

interface Props {
  chapters: Chapter[]
  activeId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, newTitle: string) => void
  onShowPages: (id: string) => void
  onContextMenu?: (e: React.MouseEvent, id: string) => void
}

const ChapterList = ({ chapters, activeId, onSelect, onShowPages, onContextMenu }: Props) => {
  const handleClick = (chapterId: string) => {
    onSelect(chapterId)
    onShowPages(chapterId)
  }

  return (
    <div className="list-container">
      {chapters.map(chapter => (
        <div
          key={chapter.id}
          className={`list-item ${activeId === chapter.id ? 'active' : ''}`}
          onClick={() => handleClick(chapter.id)}
          onContextMenu={(e) => onContextMenu?.(e, chapter.id)}
        >
          <span className="item-title">{chapter.title}</span>
        </div>
      ))}
      {chapters.length === 0 && (
        <div className="empty-list">点击 + 创建章节</div>
      )}
    </div>
  )
}

export default ChapterList
