import { useState } from 'react';

export default function TodoItem({ item, onToggle, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const completed = item.completed;

  return (
    <li className={`todo-item ${completed ? 'todo-done' : ''}`}>
      <div className="todo-row" onClick={() => setExpanded(!expanded)}>
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => { e.stopPropagation(); onToggle(item); }}
        />
        <span className="todo-name">{item.name}</span>
        <span className="todo-date">
          {item.due_date || ''}
          {item.due_time ? ' ' + item.due_time.slice(0, 5) : ''}
        </span>
        <span className="expand-arrow">{expanded ? '▾' : '▸'}</span>
      </div>

      {expanded && (
        <div className="todo-detail">
          {item.location && (
            <div className="detail-row">
              <span className="label">地點</span>
              <span>{item.location}</span>
            </div>
          )}
          {item.map_url && (
            <div className="detail-row">
              <span className="label">地圖</span>
              <a className="btn-map" href={item.map_url} target="_blank" rel="noopener noreferrer">
                開啟 Google Maps
              </a>
            </div>
          )}
          {item.notes && (
            <div className="detail-row">
              <span className="label">備註</span>
              <span>{item.notes}</span>
            </div>
          )}
          <div className="todo-actions">
            <button className="btn-edit" onClick={() => onEdit(item)}>編輯</button>
            <button className="btn-delete" onClick={() => onDelete(item.id)}>刪除</button>
          </div>
        </div>
      )}
    </li>
  );
}