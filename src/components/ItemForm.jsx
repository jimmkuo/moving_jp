import { useState } from 'react';

export default function ItemForm({ item, categories, defaultCategory, onSave, onClose }) {
  const [form, setForm] = useState({
    name: item?.name || '',
    category: item?.category || defaultCategory || '',
    price: item?.price || '',
    url: item?.url || '',
    length_cm: item?.length_cm || '',
    width_cm: item?.width_cm || '',
    height_cm: item?.height_cm || '',
    comment: item?.comment || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name.endsWith('_cm') ? (value === '' ? '' : parseFloat(value) || prev[name]) : value,
    }));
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
          <h2>{item ? '編輯商品' : '新增商品'}</h2>
          <button type="button" className="btn-close" onClick={onClose}>✕</button>
        </div>

        <label>
          名稱 <span className="required">*</span>
          <input name="name" value={form.name} onChange={handleChange} required autoFocus />
        </label>

        <label>
          分類
          <select name="category" value={form.category} onChange={handleChange} required>
            <option value="" disabled>請選擇以下</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>

        <label>
          價格
          <input name="price" value={form.price} onChange={handleChange} placeholder="¥35,000" />
        </label>

        <label>
          商品網址
          <input name="url" value={form.url} onChange={handleChange} placeholder="https://..." />
        </label>

        <fieldset className="dimensions">
          <legend>尺寸 (cm)</legend>
          <div className="dim-row">
            <label>長 <input name="length_cm" type="number" step="0.1" value={form.length_cm} onChange={handleChange} /></label>
            <label>寬 <input name="width_cm" type="number" step="0.1" value={form.width_cm} onChange={handleChange} /></label>
            <label>高 <input name="height_cm" type="number" step="0.1" value={form.height_cm} onChange={handleChange} /></label>
          </div>
        </fieldset>

        <label>
          備註
          <textarea name="comment" value={form.comment} onChange={handleChange} rows={3} />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn-cancel" onClick={onClose}>取消</button>
          <button type="submit" className="btn-save">{item ? '更新' : '新增'}</button>
        </div>
      </form>
    </div>
  );
}
