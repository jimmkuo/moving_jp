# Todo List Location 屬性 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 為抵日待辦清單（todos）新增 location（必填地址）與 map_url（選填 Google Maps 連結）欄位，前端表單可輸入、列表展開可顯示。

**Architecture:** 單一 migration（`ALTER TABLE todos ADD COLUMN`）＋ 前端三檔案改動（TodoForm / TodoItem / TodoList）。純顯示不分組，排序邏輯不變。無新依賴。

**Tech Stack:** SQL (PostgreSQL/Supabase), React 18 + Vite 6, supabase-js 2.49

**Spec:** `docs/specs/2026-08-06-todo-location-design.md`

## Global Constraints

- 不新增任何 npm 依賴
- 沿用既有 pattern：optimistic update、modal form、`sanitize` 空值轉 null
- 頁面文案使用台灣繁體中文
- `location` 必填（TodoForm `required`），DB 層 `DEFAULT '未指定'` 保護既有資料
- `map_url` 選填，空字串轉 `null`（對齊既有 due_date/due_time sanitize 模式）
- 排序規則不變：`due_date` ASC → `due_time` ASC NULLS LAST → `sort_order` ASC → `created_at` ASC
- 收合 row 不顯示 location；展開 detail 才顯示
- 不影響 items 表（購物清單）
- 無測試框架，驗證方式為 `npm run build` + 手動驗證

---

### Task 1: Database Migration — `supabase/003-todos-location.sql`

**Files:**
- Create: `supabase/003-todos-location.sql`

**Interfaces:**
- Produces: `todos` 表新增 `location TEXT NOT NULL DEFAULT '未指定'`、`map_url TEXT`（可 NULL）

- [ ] **Step 1: 建立 migration 檔案**

```sql
-- todos table: 新增 location（辦事地址）與 map_url（Google Maps 連結）
ALTER TABLE todos ADD COLUMN IF NOT EXISTS location TEXT NOT NULL DEFAULT '未指定';
ALTER TABLE todos ADD COLUMN IF NOT EXISTS map_url TEXT;
```

- [ ] **Step 2: 在 Supabase Dashboard → SQL Editor 執行此 migration**（手動步驟，需使用者執行）

---

### Task 2: TodoForm — 新增 location / map_url 輸入欄位

**Files:**
- Modify: `src/pages/TodoForm.jsx`

**Interfaces:**
- Consumes: `item`（null=新增, 物件=編輯）、`onSave(form)`、`onClose()`
- Produces: `onSave({ name, location, map_url, due_date, due_time, notes })`

- [ ] **Step 1: 改寫 `src/pages/TodoForm.jsx`**（完整替換檔案內容）

```jsx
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
```

注意：編輯模式載入既有資料時，`item.location` 一定存在（DB 有 DEFAULT 值）；若 map_url 為 null，`item?.map_url || ''` 得空字串，正確。

- [ ] **Step 2: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

- [ ] **Step 3: Commit**

```bash
git add src/pages/TodoForm.jsx
git commit -m "feat: add location and map_url inputs to TodoForm"
```

---

### Task 3: TodoList — sanitize 加入 map_url

**Files:**
- Modify: `src/pages/TodoList.jsx`（`sanitize` 函式）

**Interfaces:**
- Consumes: TodoForm 的 `onSave` payload（含 `location`, `map_url`）
- Produces: insert/update payload 中 `map_url` 空字串轉 `null`；查詢自動含新欄位（`select('*')`）

- [ ] **Step 1: 修改 `sanitize` 函式**（TodoList.jsx 第 32-36 行）

原程式碼：

```js
  const sanitize = (form) => ({
    ...form,
    due_date: form.due_date === '' ? null : form.due_date,
    due_time: form.due_time === '' ? null : form.due_time,
  });
```

改為：

```js
  const sanitize = (form) => ({
    ...form,
    due_date: form.due_date === '' ? null : form.due_date,
    due_time: form.due_time === '' ? null : form.due_time,
    map_url: form.map_url === '' ? null : form.map_url,
  });
```

其他部分不需修改（`select('*')` 自動包含新欄位）。

- [ ] **Step 2: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

- [ ] **Step 3: Commit**

```bash
git add src/pages/TodoList.jsx
git commit -m "feat: sanitize map_url empty string to null in TodoList"
```

---

### Task 4: TodoItem — 展開顯示地點與地圖連結

**Files:**
- Modify: `src/pages/TodoItem.jsx`

**Interfaces:**
- Consumes: `item`（含 `location`, `map_url`）、`onToggle(item)`、`onEdit(item)`、`onDelete(id)`
- Produces: 展開 detail 顯示「地點」行（若有值）與「地圖」按鈕（若 map_url 有值）

- [ ] **Step 1: 修改展開區塊**（TodoItem.jsx 第 23-30 行之間，備註行之前插入）

原程式碼（第 23-30 行）：

```jsx
      {expanded && (
        <div className="todo-detail">
          {item.notes && (
            <div className="detail-row">
              <span className="label">備註</span>
              <span>{item.notes}</span>
            </div>
          )}
```

改為：

```jsx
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
```

- [ ] **Step 2: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

- [ ] **Step 3: Commit**

```bash
git add src/pages/TodoItem.jsx
git commit -m "feat: show location and Google Maps link in TodoItem detail"
```

---

### Task 5: CSS — `.btn-map` 樣式

**Files:**
- Modify: `src/App.css`（append 到檔尾）

**Interfaces:**
- Consumes: TodoItem 的 `className="btn-map"`（Task 4）
- Produces: 地圖按鈕視覺（沿用 `.btn-edit` 風格：accent 邊框 + accent-dim 背景）

- [ ] **Step 1: 追加樣式到 `src/App.css` 檔尾**

```css
/* ── TodoItem map link ── */
.btn-map {
  display: inline-block;
  padding: 4px 12px;
  border-radius: var(--radius);
  border: 1px solid var(--accent);
  background: var(--accent-dim);
  color: var(--accent);
  font-size: 0.8rem;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-map:hover {
  background: var(--accent);
  color: #111;
}
```

- [ ] **Step 2: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

- [ ] **Step 3: Commit**

```bash
git add src/App.css
git commit -m "style: add btn-map link button style"
```

---

### Task 6: Housekeep — CHANGELOG + 最終驗證 + Commit

**Files:**
- Modify: `CHANGELOG.md`

- [ ] **Step 1: 更新 CHANGELOG**（時間戳用當下 `Get-Date -Format "yyyy-MM-dd HH:mm"`）

```markdown
## `2026-08-06 <HH:MM>` - Implementation: Todo List Location 屬性

### Database
- New columns on `todos`: location (TEXT NOT NULL DEFAULT '未指定'), map_url (TEXT, nullable)
- Migration: supabase/003-todos-location.sql
- Existing 25 rows auto-fill location = '未指定'

### Frontend
- TodoForm: new location input (required) + map_url input (optional), above datetime row
- TodoItem: expanded detail shows 地點 row + 開啟 Google Maps button (target=_blank) when map_url present
- TodoList: sanitize map_url '' → null (same pattern as due_date/due_time)
- CSS: .btn-map style (accent border, accent-dim bg)
- 0 new dependencies
```

- [ ] **Step 2: 最終驗證 + Commit**

Run:
```bash
npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }
git add supabase/003-todos-location.sql src/pages/TodoForm.jsx src/pages/TodoItem.jsx src/pages/TodoList.jsx src/App.css CHANGELOG.md
git status
git commit -m "feat: add location and map_url to todo list"
```

Expected: BUILD PASSED

---

**Post-implementation:** 詢問 user 是否 push GitHub + Vercel deploy（需許可）。提醒使用者執行 Supabase migration（Task 1 Step 2）。
