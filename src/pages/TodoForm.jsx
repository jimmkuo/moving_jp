import { useState } from 'react';

export default function TodoForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    name: item?.name || '',
    location: item?.location || '',
    map_url: item?.map_url || '',
    due_date: item?.due_date || '',
    due_time: item?.due_time || '',
    notes: item?.notes || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="modal-header">
          <h2>{item ? '編輯待辦' : '新增待辦'}</h2>
          <button type="button" className="btn-close" onClick={onClose}>✕</button>
        </div>

        <label>
          名稱 <span className="required">*</span>
          <input name="name" value={form.name} onChange={handleChange} required autoFocus />
        </label>

        <label>
          地點 <span className="required">*</span>
          <input name="location" value={form.location} onChange={handleChange} required placeholder="如：渋谷区役所 3F" />
        </label>

        <label>
          Google Maps 連結（選填）
          <input name="map_url" value={form.map_url} onChange={handleChange} placeholder="https://maps.google.com/..." />
        </label>

        <div className="datetime-row">
          <label>
            日期
            <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
          </label>
          <label>
            時間
            <input type="time" name="due_time" value={form.due_time} onChange={handleChange} />
          </label>
        </div>

        <label>
          備註
          <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn-cancel" onClick={onClose}>取消</button>
          <button type="submit" className="btn-save">{item ? '更新' : '新增'}</button>
        </div>
      </form>
    </div>
  );
}
