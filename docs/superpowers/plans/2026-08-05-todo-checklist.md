# 抵日待辦事項清單 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 為 moving_jp 新增 HomePage（2 按鈕導航）與抵日待辦清單（日期排序 checklist），含 DB migration、seed data、前端元件與樣式。

**Architecture:** state-based 頁面切換（App.jsx 內 `page` state），無新依賴。新 `todos` 表（Supabase），沿用既有 CRUD + optimistic update + modal 的 pattern。種子資料以抵達日 2026-08-22 為基準推算 6 階段日期。

**Tech Stack:** React 18 + Vite 6, Supabase (supabase-js 2.49), 純 CSS（深色主題）

**Spec:** `docs/specs/2026-08-05-todo-checklist-design.md`

## Global Constraints

- 不新增任何 npm 依賴（不使用 react-router）
- 沿用既有 pattern：optimistic update、modal form、RLS public policies
- 深色主題 CSS 沿用既有變數（--bg: #0f0f0f, --accent: #60a5fa）
- 日期/時間使用 Native HTML `<input type="date">` / `<input type="time">`
- Migration 檔名前綴 `002-`，放在 `supabase/`
- Seed 腳本沿用 `scripts/seed.js` 的 pattern（讀 .env、createClient、insert）
- 頁面文案與種子資料使用台灣繁體中文
- 排序規則：`due_date` ASC → `due_time` ASC NULLS LAST → `sort_order` ASC

---

### Task 1: Database Migration — `supabase/002-todos.sql`

**Files:**
- Create: `supabase/002-todos.sql`

**Interfaces:**
- Produces: `todos` 表（id, name, completed, due_date, due_time, sort_order, notes, created_at, updated_at），RLS 全放行

- [ ] **Step 1: 建立 migration 檔案**

```sql
-- todos table: 抵日待辦事項清單
CREATE TABLE IF NOT EXISTS todos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  due_date DATE,
  due_time TIME,
  sort_order INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: 靠網址保密，全放行
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_select" ON todos FOR SELECT USING (true);
CREATE POLICY "public_insert" ON todos FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON todos FOR UPDATE USING (true);
CREATE POLICY "public_delete" ON todos FOR DELETE USING (true);

-- GRANT: anon role（同 items 表 pattern）
GRANT SELECT, INSERT, UPDATE, DELETE ON todos TO anon;
```

- [ ] **Step 2: 在 Supabase Dashboard → SQL Editor 執行此 migration**（手動步驟，需使用者執行）

---

### Task 2: Seed Script — `scripts/seed-todos.js`

**Files:**
- Create: `scripts/seed-todos.js`

**Interfaces:**
- Consumes: `todos` 表（Task 1）
- Produces: 25 筆種子資料（插入 supabase `todos`）

- [ ] **Step 1: 建立 seed script**

```js
// Run: node scripts/seed-todos.js
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const envContent = readFileSync('.env', 'utf8');
const getEnv = (key) => envContent.match(new RegExp(`^${key}=(.+)$`, 'm'))?.[1];

const supabase = createClient(getEnv('VITE_SUPABASE_URL'), getEnv('VITE_SUPABASE_ANON_KEY'));

const seed = [
  { name: '預約瓦斯開栓立會', due_date: '2026-08-08', notes: '都市瓦斯/丙烷必須專人到場，沒預約入住前無熱水' },
  { name: '申請資格外活動許可申請書', due_date: '2026-08-08', notes: '如有打工，事先下載印出填妥' },
  { name: '準備別送品申告書一式兩份', due_date: '2026-08-08', notes: '提前填好兩份紙本' },
  { name: '準備印章', due_date: '2026-08-08', notes: '12mm 圓形木頭印章，姓氏/全名皆可，不可橡皮章' },
  { name: '準備現金 10~20 萬日幣', due_date: '2026-08-08', notes: '開戶前無法轉帳，初期許多地方只收現金' },
  { name: '買好 7~14 天日本網卡', due_date: '2026-08-08', notes: 'eSIM 或 SIM 卡，過渡期網路' },
  { name: '領取在留卡 & 確認打工許可章', due_date: '2026-08-22', notes: '通過入國審查，出示護照與簽證，當場領取在留卡。如有打工，確認在留卡背面已蓋許可章' },
  { name: '海關走人工通道蓋別送品申告書', due_date: '2026-08-22', notes: '領完行李走「有工作人員」通道，遞交兩份申告書' },
  { name: '取回蓋有海關章的申告書正本', due_date: '2026-08-22', notes: '務必拿回 1 份蓋有海關章的正本，妥善保存，未來收國際包裹免稅用' },
  { name: '確認房間燈具水電', due_date: '2026-08-23', notes: '部分日本租屋無頂燈，若無請當天去家電賣場或 Nitori 購買' },
  { name: '拉上窗簾', due_date: '2026-08-23', notes: '事先量好尺寸，確保隱私' },
  { name: '瓦斯專人開栓', due_date: '2026-08-23', notes: '配合事先預約時間，等候瓦斯公司人員前來開通熱水' },
  { name: '前往區役所：住民登錄', due_date: '2026-08-23', due_time: '09:00', notes: '最重要一步！官員在在留卡背面列印日本住址。有了地址才能辦手機。' },
  { name: '申辦國民健康保險與年金', due_date: '2026-08-23', due_time: '09:00', notes: '同場地申請，發健康保險證（或後續郵寄）' },
  { name: '申請 2~3 份住民票', due_date: '2026-08-23', due_time: '09:00', notes: '現場自費列印住民票（戶籍謄本），後續開戶/簽約/工作合約常需用到' },
  { name: '申辦日本手機門號', due_date: '2026-08-24', notes: 'ahamo/LINEMO/UQ Mobile/Y!mobile/樂天。必備：護照+已打地址的在留卡。取得 070/080/090 號碼，才能辦銀行開戶。' },
  { name: '郵局銀行開戶 (ゆうちょ銀行)', due_date: '2026-08-25', notes: '必備：在留卡+日本電話號碼+印章+學生證/工作證明。外籍未滿 6 個月傳統大銀行通常拒絕，ゆうちょ最友善。' },
  { name: '申請家用寬頻網路', due_date: '2026-08-27', notes: '光回線需 2~4 週，完成開戶後立刻預約。急用可先辦 5G Home Router（docomo home 5G / SoftBank Air）。' },
  { name: '採購家具與大型家電', due_date: '2026-08-27', notes: 'Nitori/Bic Camera/Yodobashi（新生活套裝）/ Jimoty（二手）。必要：冰箱、洗衣機、微波爐、吹風機。' },
  { name: '綁定 Mobile Suica / PASMO', due_date: '2026-08-27', notes: '在手機 Wallet 綁定交通卡' },
  { name: '下載 PayPay 並綁定郵局帳戶', due_date: '2026-08-27', notes: '實名認證綁定剛開好的郵局帳戶' },
  { name: '確認垃圾分類與投放時間', due_date: '2026-08-30', notes: '依區役所發放的「垃圾曆」（ゴミカレンダー），購買該區指定垃圾袋，確認可燃/不可燃/資源回收時間' },
  { name: '申請 My Number Card 實體卡', due_date: '2026-08-30', notes: '收到郵寄通知書後，可線上申請實體卡。日後超商印住民票、各項行政極方便。' },
  { name: '通知海外家人寄送別送品包裹', due_date: '2026-08-30', notes: '外箱大字註明「別送品」，妥善保管機場蓋章的申告書' },
  { name: '保管機場蓋章的申告書備用', due_date: '2026-08-30', notes: '等海關通知時提出' },
];

const { error } = await supabase.from('todos').insert(seed);
if (error) {
  console.error('Seed failed:', error);
  process.exit(1);
}
console.log(`Seeded ${seed.length} todos.`);
```

- [ ] **Step 2: 執行 seed 驗證**

Run: `node scripts/seed-todos.js`
Expected: `Seeded 25 todos.`

---

### Task 3: Refactor App.jsx + 建立 `src/pages/` 目錄與 ShoppingPage.jsx

**Files:**
- Create: `src/pages/ShoppingPage.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `src/lib/supabase.js`、`src/components/{FilterBar,ItemCard,ItemForm}.jsx`
- Produces: `ShoppingPage({ onBack })`；App.jsx 提供 `page` state 路由

- [ ] **Step 1: 建立 `src/pages/` 目錄**

Run: `New-Item -ItemType Directory -Path "src\pages" -Force`

- [ ] **Step 2: 建立 `src/pages/ShoppingPage.jsx`**

把現有 `src/App.jsx` 全部內容搬入，調整 import 路徑（`./components` → `../components`，`./lib` → `../lib`），header 加返回鈕：

```jsx
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import FilterBar from '../components/FilterBar';
import ItemCard from '../components/ItemCard';
import ItemForm from '../components/ItemForm';

const CATEGORIES = ['大型家具家電', '小型家電', '消耗品', '生活用品', '之後再買'];
const STATUSES = ['未買', '已買'];

export default function ShoppingPage({ onBack }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeStatus, setActiveStatus] = useState('全部');
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const filtered = items.filter((item) => {
    if (activeCategory !== '全部' && item.category !== activeCategory) return false;
    if (activeStatus !== '全部' && item.status !== activeStatus) return false;
    return true;
  });

  const handleToggleStatus = async (item) => {
    const next = item.status === '未買' ? '已買' : '未買';
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: next } : i))
    );
    await supabase.from('items').update({ status: next }).eq('id', item.id);
  };

  const sanitize = (form) => ({
    ...form,
    length_cm: form.length_cm === '' ? null : form.length_cm,
    width_cm: form.width_cm === '' ? null : form.width_cm,
    height_cm: form.height_cm === '' ? null : form.height_cm,
  });

  const handleSave = async (form) => {
    const payload = sanitize(form);
    if (editingItem) {
      setItems((prev) =>
        prev.map((i) => (i.id === editingItem.id ? { ...i, ...payload } : i))
      );
      setFormOpen(false);
      setEditingItem(null);
      const { error } = await supabase
        .from('items')
        .update({ ...payload, updated_at: new Date() })
        .eq('id', editingItem.id);
      if (error) {
        alert('更新失敗: ' + error.message);
        fetchItems();
      }
    } else {
      const { data, error } = await supabase.from('items').insert(payload).select();
      if (error) { alert('新增失敗: ' + error.message); return; }
      if (data) setItems((prev) => [data[0], ...prev]);
      setFormOpen(false);
      setEditingItem(null);
    }
  };

  const handleDelete = async (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from('items').delete().eq('id', id);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const openAdd = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  return (
    <div className="app">
      <header className="app-header">
        <button className="btn-back" onClick={onBack}>← 返回</button>
        <h1>搬家購物清單</h1>
        <span className="count">{filtered.length} 項</span>
      </header>

      <FilterBar
        categories={CATEGORIES}
        statuses={STATUSES}
        activeCategory={activeCategory}
        activeStatus={activeStatus}
        onCategoryChange={setActiveCategory}
        onStatusChange={setActiveStatus}
      />

      {loading ? (
        <p className="loading">載入中...</p>
      ) : filtered.length === 0 ? (
        <p className="empty">尚無項目，按右下角 + 新增</p>
      ) : (
        <ul className="item-list">
          {filtered.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onToggle={handleToggleStatus}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      <button className="fab" onClick={openAdd}>＋</button>

      {formOpen && (
        <ItemForm
          item={editingItem}
          categories={CATEGORIES}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditingItem(null); }}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 3: 改寫 `src/App.jsx`**（state-based router）

```jsx
import { useState } from 'react';
import HomePage from './pages/HomePage';
import ShoppingPage from './pages/ShoppingPage';
import TodoList from './pages/TodoList';

export default function App() {
  const [page, setPage] = useState('home');

  if (page === 'list') {
    return <ShoppingPage onBack={() => setPage('home')} />;
  }
  if (page === 'todos') {
    return <TodoList onBack={() => setPage('home')} />;
  }
  return <HomePage onNavigate={setPage} />;
}
```

注意：`HomePage` / `TodoList` 尚未建立，build 在此任務會失敗，屬預期。先不要 commit 此任務。

---

### Task 4: 建立 `src/pages/HomePage.jsx`

**Files:**
- Create: `src/pages/HomePage.jsx`

**Interfaces:**
- Consumes: `onNavigate` prop（App.jsx 傳入 `setPage`）
- Produces: 2 個導航按鈕（`onNavigate('list')` / `onNavigate('todos')`）

- [ ] **Step 1: 建立 HomePage**

```jsx
export default function HomePage({ onNavigate }) {
  return (
    <div className="home-page">
      <h1>搬家必備工具</h1>
      <button className="home-btn" onClick={() => onNavigate('list')}>
        <span className="home-btn-icon">📋</span>
        <span>購物清單</span>
      </button>
      <button className="home-btn" onClick={() => onNavigate('todos')}>
        <span className="home-btn-icon">✅</span>
        <span>抵日待辦事項</span>
      </button>
    </div>
  );
}
```

---

### Task 5: 建立 `src/pages/TodoForm.jsx`

**Files:**
- Create: `src/pages/TodoForm.jsx`

**Interfaces:**
- Consumes: `item`（null=新增, 物件=編輯）、`onSave(form)`、`onClose()`
- Produces: `onSave({ name, due_date, due_time, notes })`

- [ ] **Step 1: 建立 TodoForm modal**

```jsx
import { useState } from 'react';

export default function TodoForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    name: item?.name || '',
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

---

### Task 6: 建立 `src/pages/TodoItem.jsx`

**Files:**
- Create: `src/pages/TodoItem.jsx`

**Interfaces:**
- Consumes: `item`、`onToggle(item)`、`onEdit(item)`、`onDelete(id)`
- Produces: 展開/折疊卡片，顯示 notes、日期時間

- [ ] **Step 1: 建立 TodoItem**

```jsx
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
```

---

### Task 7: 建立 `src/pages/TodoList.jsx`

**Files:**
- Create: `src/pages/TodoList.jsx`

**Interfaces:**
- Consumes: TodoItem、TodoForm、`src/lib/supabase.js`、`onBack()`
- Produces: TODO 主頁（fetch / toggle / save / delete，全部 optimistic）

- [ ] **Step 1: 建立 TodoList 頁面**

```jsx
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';

export default function TodoList({ onBack }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchTodos = async () => {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('due_time', { ascending: true, nullsFirst: true })
      .order('sort_order', { ascending: true });
    if (!error) setTodos(data);
    setLoading(false);
  };

  useEffect(() => { fetchTodos(); }, []);

  const handleToggle = async (item) => {
    const next = !item.completed;
    setTodos((prev) => prev.map((t) => (t.id === item.id ? { ...t, completed: next } : t)));
    await supabase.from('todos').update({ completed: next }).eq('id', item.id);
  };

  const handleSave = async (form) => {
    if (editingItem) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingItem.id ? { ...t, ...form } : t))
      );
      setFormOpen(false);
      setEditingItem(null);
      await supabase
        .from('todos')
        .update({ ...form, updated_at: new Date() })
        .eq('id', editingItem.id);
    } else {
      const { data, error } = await supabase.from('todos').insert(form).select();
      if (error) { alert('新增失敗: ' + error.message); return; }
      if (data) setTodos((prev) => [data[0], ...prev]);
      setFormOpen(false);
    }
  };

  const handleDelete = async (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    await supabase.from('todos').delete().eq('id', id);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const openAdd = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  return (
    <div className="app">
      <header className="app-header">
        <button className="btn-back" onClick={onBack}>← 返回</button>
        <h1>抵日待辦事項</h1>
        <span className="count">{todos.filter((t) => !t.completed).length} 項未完成</span>
      </header>

      {loading ? (
        <p className="loading">載入中...</p>
      ) : todos.length === 0 ? (
        <p className="empty">尚無項目，按右下角 + 新增</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              item={todo}
              onToggle={handleToggle}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      <button className="fab" onClick={openAdd}>＋</button>

      {formOpen && (
        <TodoForm
          item={editingItem}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditingItem(null); }}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

---

### Task 8: 新增 CSS 樣式 — `src/App.css`

**Files:**
- Modify: `src/App.css`（append 到檔尾）

- [ ] **Step 1: 追加樣式**

```css
/* ── HomePage ── */
.home-page {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 40px 20px;
}
.home-page h1 {
  font-size: 1.6rem;
  margin-bottom: 24px;
  color: var(--text);
}
.home-btn {
  width: 100%;
  max-width: 300px;
  padding: 16px 24px;
  font-size: 1.15rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: background 0.15s;
}
.home-btn:hover {
  background: var(--surface-hover);
}
.home-btn-icon {
  font-size: 1.4rem;
}

/* ── Back button (shared) ── */
.btn-back {
  background: none;
  border: none;
  color: var(--accent);
  font-size: 0.95rem;
  cursor: pointer;
  padding: 4px 8px;
}

/* ── TodoList ── */
.todo-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.todo-item {
  border-bottom: 1px solid var(--border);
}
.todo-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
}
.todo-name {
  flex: 1;
  font-size: 0.95rem;
}
.todo-date {
  font-size: 0.8rem;
  color: var(--accent);
  white-space: nowrap;
  min-width: 80px;
  text-align: right;
}
.todo-done .todo-name {
  text-decoration: line-through;
  color: var(--text-muted);
}
.todo-done {
  background: rgba(255,255,255,0.02);
}
.todo-detail {
  padding: 0 16px 12px 36px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.todo-actions {
  display: flex;
  gap: 8px;
}

/* ── TodoForm datetime row ── */
.datetime-row {
  display: flex;
  gap: 12px;
}
.datetime-row label {
  flex: 1;
}
.datetime-row input[type="date"],
.datetime-row input[type="time"] {
  width: 100%;
}
```

- [ ] **Step 2: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

---

### Task 9: Housekeep — CHANGELOG + Commit

**Files:**
- Modify: `CHANGELOG.md`

- [ ] **Step 1: 更新 CHANGELOG**（時間戳用當下 `Get-Date -Format "yyyy-MM-dd HH:mm"`）

```markdown
## `2026-08-05 <HH:MM>` - Implementation: 抵日待辦事項清單

### Database
- New `todos` table: id, name, completed, due_date, due_time, sort_order, notes, timestamps
- Migration: supabase/002-todos.sql
- RLS policies: public select/insert/update/delete (same as items)
- Seed script: scripts/seed-todos.js (25 items, 6 phases, based on arrival date 8/22)

### Frontend
- New pages: HomePage, ShoppingPage (extracted from App), TodoList, TodoItem, TodoForm
- App.jsx refactored with state-based routing (home/list/todos)
- TodoList: chronological flat list sorted by due_date → due_time → sort_order
- TodoItem: checkbox toggle, expand/collapse for notes, optimistic update
- TodoForm: modal with name, date (native picker), time (native picker), notes
- CSS: home-page, todo-list, todo-item, todo-row, datetime-row styles
- 0 new dependencies (pure React + Vite + Supabase)
```

- [ ] **Step 2: 最終驗證 + Commit**

Run:
```bash
npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }
git add supabase/002-todos.sql scripts/seed-todos.js src/pages/ src/App.jsx src/App.css CHANGELOG.md
git status
git commit -m "feat: add todo checklist page with due dates, refactor App routing"
```

Expected: BUILD PASSED

---

**Post-implementation:** 詢問 user 是否 push GitHub + Vercel deploy（需許可）。
