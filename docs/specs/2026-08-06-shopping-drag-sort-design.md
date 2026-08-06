# 購物清單拖曳排序設計

日期：2026-08-06
專案：moving_jp
狀態：已批准

## 背景

購物清單（items）目前以 `created_at DESC` 排序，無法自訂順序。使用者希望拖曳調整 item 順序，排列成自己想要的優先序。

## 需求

1. **全域排序**：所有 item 共用一個排序順序（不分類、不因篩選而改變）。
2. **隨時可拖曳**：每個 item row 左側有拖曳把手（⠿），不需進入編輯模式。
3. **@dnd-kit**：使用 `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`（1 個 repo，共約 10KB gzip）。
4. 排序後立即生效並持久化到 Supabase。

## 資料庫變更

Migration：`supabase/004-items-sort-order.sql`

```sql
ALTER TABLE items ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;
-- 現有 43 筆用 created_at ASC 依序編號
UPDATE items SET sort_order = sub.rn
FROM (SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) AS rn FROM items) sub
WHERE items.id = sub.id;
```

- `sort_order INTEGER DEFAULT 0`：排序鍵，每次拖曳後重新編號（0, 1, 2, ...）
- RLS / GRANT 不受影響
- 查詢：`fetchItems` 改用 `.order('sort_order', { ascending: true })` 取代 `.order('created_at', { ascending: false })`

## 前端變更

### 新增依賴

```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

### 新增 `src/components/SortableItemCard.jsx`

包裝 ItemCard，注入 `useSortable`：

- `useSortable({ id: item.id })` 取得 `attributes`, `listeners`, `setNodeRef`, `transform`, `transition`
- render `<li>` 用 `setNodeRef` + inline style（transform/transition，`CSS.Transform.toString(transform)`）
- 左側加拖曳把手 `<span className="drag-handle" {...attributes} {...listeners}>⠿</span>`
- 把手只綁定 drag events，row 其他區域仍可點擊展開（不影響原 UX）
- 將 `dragHandle` 傳給 ItemCard

### 修改 `src/pages/ShoppingPage.jsx`

- 匯入 `DndContext`, `closestCenter`, `PointerSensor`, `TouchSensor`, `useSensor`, `useSensors`, `SortableContext`, `verticalListSortingStrategy`
- sensors：`PointerSensor`（desktop）+ `TouchSensor`（mobile），`useSensor` 帶 activationConstraint（touch: distance 8px）
- 包裝 `<DndContext onDragEnd={handleDragEnd}>` + `<SortableContext items={filtered.map(i => i.id)} strategy={verticalListSortingStrategy}>`
- `handleDragEnd({ active, over })`：
  - 若無 `over` 或 `active.id === over.id` → return
  - 用 `arrayMove`（@dnd-kit/sortable）重排 `filtered` array
  - **關鍵**：filtered 可能不是全部 items。重排後要對應回全量 state：
    - 方案：直接以 `filtered` 重排後的順序為準，將其他（被篩選掉的）items 保持原相對順序，合併出全量新順序
    - 更簡單方案：全域排序時，拖曳結果直接重排 items array（非 filtered）— 但 UI 顯示的是 filtered...
    - **決定**：因為是全域排序，拖曳時若 `activeCategory`/`activeStatus` 非「全部」，仍允許拖曳，重排結果以「當下顯示的 filtered 順序」為基準計算全量新順序（被隱藏的 items 插入到原位）
  - 實作細節：在 Task 3（實作計畫）中明確給出 `reorderAllItems(items, filtered, active, over)` 的完整程式碼
- 持久化：`supabase.from('items').upsert(items.map((item, i) => ({ id: item.id, sort_order: i })))`
  - 全部 items 重新編號（43 筆，單次 upsert，無效能問題）
  - 失敗時：alert + `fetchItems()` 復原
- 新增 item 時：`sort_order` 設為目前 `items.length`（= max+1，排到最後）

### 修改 `src/components/ItemCard.jsx`

- 新增 `dragHandle` prop
- 在 checkbox 左側 render `{dragHandle}`（SortableItemCard 傳入）

### 修改 `src/App.css`

- `.drag-handle`：cursor: grab、touch-action: none（防止觸控時捲動）、color: var(--text-muted)、padding 適當
- `.item-row` 若需要，調整 padding 容納把手

## 排序流程

1. 按住 `⠿` 拖曳（touch: distance 8px 啟動，避免誤觸）
2. `onDragEnd` → `arrayMove` 重排 filtered → 合併回全量 items
3. 本地 state 立即更新（optimistic）
4. `upsert` 全部 items 的 `sort_order`（0..N-1）到 DB
5. 失敗 → alert + fetchItems() 復原

## 不變事項

- 篩選邏輯不變（分類 tabs + 狀態按鈕）
- 展開/收合、編輯、刪除、勾選行為不變
- 其他頁面（TodoList）不受影響
- todos 表不受影響

## 驗證

1. `npm run build` 通過
2. 手動驗證（dev server）：
   - 桌面：滑鼠拖曳把手，item 移動，鬆手後位置保留（重整頁面仍在）
   - 手機：觸控拖曳把手，距離 >8px 才啟動拖曳，鬆手後位置保留
   - 篩選「大型家具家電」後拖曳：全域順序被修改，切換到「全部」看到新順序
   - 新增 item 後出現在列表最後
   - 拖曳期間其他 item 順滑讓位（動畫）
3. Supabase 執行 migration 後確認 sort_order 欄位與既有值

## 本次不做（YAGNI）

- 分類內排序（每個分類獨立順序）
- 長按任意位置拖曳（僅把手可拖）
- 排序鎖定/重置按鈕
- 拖曳時長按震動回饋（haptic）
- 離線排隊同步
