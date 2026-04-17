import { Page } from '../types'

interface Props {
  pages: Page[]
  activeId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, newTitle: string) => void
  onContextMenu?: (e: React.MouseEvent, id: string) => void
}

const PageList = ({ pages, activeId, onSelect, onContextMenu }: Props) => {
  return (
    <div className="list-container">
      {pages.map(page => (
        <div
          key={page.id}
          className={`list-item ${activeId === page.id ? 'active' : ''}`}
          onClick={() => onSelect(page.id)}
          onContextMenu={(e) => onContextMenu?.(e, page.id)}
        >
          <span className="item-title">{page.title}</span>
        </div>
      ))}
      {pages.length === 0 && (
        <div className="empty-list">点击 + 创建页面</div>
      )}
    </div>
  )
}

export default PageList
