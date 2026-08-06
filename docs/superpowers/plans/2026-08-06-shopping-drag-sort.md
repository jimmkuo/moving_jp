# 購物清單拖曳排序 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 為購物清單（items）新增全域拖曳排序：@dnd-kit 拖曳把手、`sort_order` 欄位、拖曳後持久化到 Supabase。

**Architecture:** `sort_order INTEGER` 排序鍵，每次拖曳後全量重新編號（0..N-1）。`SortableItemCard` 包裝 `ItemCard` 注入 `useSortable` + 拖曳把手。篩選狀態下拖曳時，用 slot 取代法把新的 filtered 順序合併回全量 items（被隱藏的 items 保持在原位置）。

**Tech Stack:** React 18 + Vite 6, Supabase, @dnd-kit/core 6.3.1 + @dnd-kit/sortable 10.0.0 + @dnd-kit/utilities 3.2.2

**Spec:** `docs/specs/2026-08-06-shopping-drag-sort-design.md`

## Global Constraints

- 全域排序：所有 items 共用一個 `sort_order` 序列（0, 1, 2, ...）
- 隨時可拖曳：只有拖曳把手（⠿）可觸發拖曳，row 其他區域維持展開/收合
- 拖曳啟動：desktop `distance: 8px`、touch `distance: 8px`（避免誤觸）
- 拖曳後：本地 state 立即更新（optimistic），`upsert` 全部 items 的 `sort_order`
- 篩選狀態下拖曳：以當下顯示的 filtered 順序為基準，被隱藏的 items 插入到原位（slot 取代法）
- 查詢：`fetchItems` 改為 `.order('sort_order', { ascending: true })`
- 新增 item：`sort_order = items.length`（排到最後）
- 頁面文案使用台灣繁體中文
- 無測試框架，驗證方式為 `npm run build` + 手動驗證
- 不影響 todos 表與 TodoList 頁面

---

### Task 1: Database Migration — `supabase/004-items-sort-order.sql`

**Files:**
- Create: `supabase/004-items-sort-order.sql`

**Interfaces:**
- Produces: `items` 表新增 `sort_order INTEGER DEFAULT 0`，現有 43 筆依 `created_at ASC` 依序編號 1..N

- [ ] **Step 1: 建立 migration 檔案**

```sql
-- items table: 新增 sort_order（拖曳排序鍵，全域序列）
ALTER TABLE items ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- 現有資料依 created_at 舊→新 依序編號
UPDATE items SET sort_order = sub.rn
FROM (SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) AS rn FROM items) sub
WHERE items.id = sub.id;
```

- [ ] **Step 2: 在 Supabase Dashboard → SQL Editor 執行此 migration**（手動步驟，需使用者執行）

---

### Task 2: 安裝依賴 + ItemCard 支援 dragHandle/style props

**Files:**
- Modify: `package.json`（npm install 自動更新）
- Modify: `src/components/ItemCard.jsx`
- Modify: `src/App.css`

**Interfaces:**
- Consumes: 無
- Produces: `ItemCard` 新增 `dragHandle`（JSX）與 `style`（CSSProperties）props；`.drag-handle` CSS class

- [ ] **Step 1: 安裝 @dnd-kit 依賴**

Run: `npm install @dnd-kit/core@^6.3.1 @dnd-kit/sortable@^10.0.0 @dnd-kit/utilities@^3.2.2`
Expected: `added 3 packages`（package.json dependencies 增加 3 項）

- [ ] **Step 2: 改寫 `src/components/ItemCard.jsx`**（完整替換）

```jsx
import { useState } from 'react';

export default function ItemCard({ item, onToggle, onEdit, onDelete, dragHandle, style }) {
  const [expanded, setExpanded] = useState(false);
  const bought = item.status === '已買';

  return (
    <li className={`item-card ${bought ? 'bought' : ''}`} style={style}>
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
```

注意：`dragHandle` 為 undefined 時（其他頁面或其他用途）不影響原有行為。

- [ ] **Step 3: 追加 `.drag-handle` 樣式到 `src/App.css` 檔尾**

```css
/* ── Drag handle (sortable) ── */
.drag-handle {
  cursor: grab;
  touch-action: none;
  color: var(--text-muted);
  padding: 4px 6px;
  font-size: 1rem;
  user-select: none;
  -webkit-user-select: none;
  flex-shrink: 0;
}
.drag-handle:active {
  cursor: grabbing;
}
```

- [ ] **Step 4: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/components/ItemCard.jsx src/App.css
git commit -m "feat: install dnd-kit, add dragHandle/style props to ItemCard"
```

---

### Task 3: 建立 `src/components/SortableItemCard.jsx`

**Files:**
- Create: `src/components/SortableItemCard.jsx`

**Interfaces:**
- Consumes: `ItemCard`（Task 2 的 dragHandle/style props）、`useSortable` from @dnd-kit/sortable
- Produces: `SortableItemCard({ item, onToggle, onEdit, onDelete })` — 包裝 ItemCard，拖曳時降低透明度

- [ ] **Step 1: 建立 SortableItemCard**

```jsx
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ItemCard from './ItemCard';

export default function SortableItemCard({ item, onToggle, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : undefined,
  };

  return (
    <ItemCard
      item={item}
      onToggle={onToggle}
      onEdit={onEdit}
      onDelete={onDelete}
      style={style}
      dragHandle={
        <span
          className="drag-handle"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
        >
          ⠿
        </span>
      }
    />
  );
}
```

注意：`onClick` stopPropagation 確保按住把手不會觸發 row 的展開/收合。

- [ ] **Step 2: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

- [ ] **Step 3: Commit**

```bash
git add src/components/SortableItemCard.jsx
git commit -m "feat: add SortableItemCard wrapper with drag handle"
```

---

### Task 4: ShoppingPage — 整合 DndContext + 排序持久化

**Files:**
- Modify: `src/pages/ShoppingPage.jsx`

**Interfaces:**
- Consumes: `SortableItemCard`（Task 3）、@dnd-kit/core（DndContext, sensors, closestCenter）、@dnd-kit/sortable（SortableContext, verticalListSortingStrategy, arrayMove）
- Produces: 拖曳排序 UI；`fetchItems` 改按 `sort_order ASC`；新增 item 排最後；`handleDragEnd` 合併排序並 upsert 持久化

- [ ] **Step 1: 新增 module-level `mergeReorder` 函式**（ShoppingPage.jsx 頂部，const 之後）

```jsx
const mergeReorder = (allItems, newFilteredIds) => {
  const idSet = new Set(newFilteredIds);
  const itemById = new Map(allItems.map((it) => [it.id, it]));
  const slots = allItems
    .map((it, i) => (idSet.has(it.id) ? i : null))
    .filter((i) => i !== null);
  const result = [...allItems];
  slots.forEach((slot, i) => {
    result[slot] = itemById.get(newFilteredIds[i]);
  });
  return result;
};
```

- [ ] **Step 2: 更新 import 區**

```jsx
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import FilterBar from '../components/FilterBar';
import SortableItemCard from '../components/SortableItemCard';
import ItemForm from '../components/ItemForm';
```

- [ ] **Step 3: 修改 `fetchItems` 排序**（第 18-25 行）

原程式碼：

```jsx
  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setItems(data);
    setLoading(false);
  };
```

改為：

```jsx
  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('sort_order', { ascending: true });
    if (!error) setItems(data);
    setLoading(false);
  };
```

- [ ] **Step 4: 新增 sensors 與 handleDragEnd**（component 內，`handleToggleStatus` 之後）

```jsx
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const oldIndex = filtered.findIndex((i) => i.id === active.id);
    const newIndex = filtered.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const newFiltered = arrayMove(filtered, oldIndex, newIndex);
    const reordered = mergeReorder(items, newFiltered.map((i) => i.id));
    setItems(reordered);
    const { error } = await supabase
      .from('items')
      .upsert(reordered.map((item, i) => ({ id: item.id, sort_order: i })));
    if (error) {
      alert('排序儲存失敗: ' + error.message);
      fetchItems();
    }
  };
```

- [ ] **Step 5: 修改新增 item 的 payload**（`handleSave` 的 insert 分支，第 69 行）

原程式碼：

```jsx
      const { data, error } = await supabase.from('items').insert(payload).select();
```

改為：

```jsx
      const { data, error } = await supabase.from('items').insert({ ...payload, sort_order: items.length }).select();
```

- [ ] **Step 6: 包裝列表 JSX**（第 114-124 行）

原程式碼：

```jsx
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
```

改為：

```jsx
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filtered.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            <ul className="item-list">
              {filtered.map((item) => (
                <SortableItemCard
                  key={item.id}
                  item={item}
                  onToggle={handleToggleStatus}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
```

- [ ] **Step 7: 驗證 build**

Run: `npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }`
Expected: BUILD PASSED

- [ ] **Step 8: Commit**

```bash
git add src/pages/ShoppingPage.jsx
git commit -m "feat: integrate dnd-kit drag sort with sort_order persistence"
```

---

### Task 5: Housekeep — CHANGELOG + 最終驗證 + Commit

**Files:**
- Modify: `CHANGELOG.md`

- [ ] **Step 1: 更新 CHANGELOG**（時間戳用當下 `Get-Date -Format "yyyy-MM-dd HH:mm"`）

```markdown
## `2026-08-06 <HH:MM>` - Implementation: 購物清單拖曳排序

### Database
- New column on `items`: sort_order (INTEGER DEFAULT 0, global sequence)
- Migration: supabase/004-items-sort-order.sql
- Existing 43 rows numbered by created_at ASC (1..N)

### Dependencies
- Added @dnd-kit/core 6.3.1, @dnd-kit/sortable 10.0.0, @dnd-kit/utilities 3.2.2 (~10KB gzip)

### Frontend
- New component: SortableItemCard (wraps ItemCard with useSortable, drag handle ⠿)
- ItemCard: new dragHandle + style props (row renders handle left of checkbox)
- ShoppingPage: DndContext + SortableContext integration, sensors (desktop/touch, distance 8px)
- handleDragEnd: arrayMove + mergeReorder (hidden items keep their slots), upsert all sort_orders
- fetchItems: order by sort_order ASC (was created_at DESC)
- New item: sort_order = items.length (appends to end)
- CSS: .drag-handle style (grab cursor, touch-action none)
- 3 new dependencies (dnd-kit family)
```

- [ ] **Step 2: 最終驗證 + Commit**

Run:
```bash
npm run build; if ($?) { Write-Host "BUILD PASSED" } else { Write-Host "BUILD FAILED" }
git add supabase/004-items-sort-order.sql src/components/ItemCard.jsx src/components/SortableItemCard.jsx src/pages/ShoppingPage.jsx src/App.css package.json package-lock.json CHANGELOG.md
git status
git commit -m "feat: add drag sort to shopping list with sort_order persistence"
```

Expected: BUILD PASSED

---

**Post-implementation:** 詢問 user 是否 push GitHub + Vercel deploy（需許可）。提醒使用者執行 Supabase migration（Task 1 Step 2）。
