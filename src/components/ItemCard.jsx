import { useState } from 'react';

export default function ItemCard({ item, onToggle, onEdit, onDelete, dragHandle, style, nodeRef }) {
  const [expanded, setExpanded] = useState(false);
  const bought = item.status === '已買';

  return (
    <li className={`item-card ${bought ? 'bought' : ''}`} style={style} ref={nodeRef}>
      <div className="item-row" onClick={() => setExpanded(!expanded)}>
        {dragHandle}
        <input
          type="checkbox"
          checked={bought}
          onChange={(e) => { e.stopPropagation(); onToggle(item); }}
        />
        <span className="item-name">{item.name}</span>
        <span className="item-badge">{item.category}</span>
        {item.price && <span className="item-price">{item.price}</span>}
        <span className="expand-arrow">{expanded ? '▾' : '▸'}</span>
      </div>

      {expanded && (
        <div className="item-detail">
          {item.url && (
            <div className="detail-row">
              <span className="label">網址</span>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="link">
                {item.url.length > 50 ? item.url.slice(0, 50) + '...' : item.url}
              </a>
            </div>
          )}
          {(item.length_cm || item.width_cm || item.height_cm) && (
            <div className="detail-row">
              <span className="label">尺寸</span>
              <span>{item.length_cm || '-'} x {item.width_cm || '-'} x {item.height_cm || '-'} cm</span>
            </div>
          )}
          {item.comment && (
            <div className="detail-row">
              <span className="label">備註</span>
              <span>{item.comment}</span>
            </div>
          )}
          <div className="item-actions">
            <button className="btn-edit" onClick={() => onEdit(item)}>編輯</button>
            <button className="btn-delete" onClick={() => onDelete(item.id)}>刪除</button>
          </div>
        </div>
      )}
    </li>
  );
}
