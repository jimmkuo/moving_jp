# Changelog

## `2026-08-11 10:00` - UX: 備註欄限定垂直縮放

### Frontend
- App.css: `label textarea` 新增 `resize: vertical` — 購物清單與待辦清單的備註欄只能上下縮放，禁止左右拉寬而超出 modal（`max-width: 500px`）
- 手機相容：modal 既有 `max-height: 90dvh; overflow-y: auto`，垂直拉高後自行捲動，不破版
- Build verified: PASSED (84 modules)

## `2026-08-06 16:15` - Bugfix: Drag Sort Save Error + README Update

### Bugfixes
- ShoppingPage: drag sort save replaced `upsert` with per-item `.update({ sort_order })` — upsert's INSERT path triggered `null value in column "name" of relation "items" violates not-null constraint`; per-item update only touches sort_order
- Build verified: PASSED (84 modules)

### Docs
- README: added drag sort feature note, sort_order column in items schema, location/map_url columns in todos schema, migrations list updated (001-004)

## `2026-08-06 15:49` - Implementation: 購物清單拖曳排序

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

## `2026-08-06 15:24` - Implementation: Todo List Location 屬性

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

## `2026-08-05 16:04` - Code Review Fixes (Final Review)

### Bugfixes
- TodoList: sanitize empty due_date/due_time '' → null before insert/update (matches ShoppingPage pattern), fixing failed add when date left blank
- TodoList: edit-path update now checks error (alert + fetchTodos), no more silent UI/DB desync
- TodoList: sort order aligned with spec — due_date ASC → due_time ASC NULLS LAST → sort_order ASC → created_at ASC (no-time items go last within their day)
- TodoList: newly added item placed in correct chronological position via compareTodos client-side sort (matches server order chain)
- Build verified: PASSED (78 modules)

## `2026-08-05 15:05` - Implementation: 抵日待辦事項清單

### Database
- New `todos` table: id, name, completed, due_date, due_time, sort_order, notes, timestamps
- Migration: supabase/002-todos.sql
- RLS policies: public select/insert/update/delete (same as items)
- GRANT SELECT, INSERT, UPDATE, DELETE ON todos TO anon
- Seed script: scripts/seed-todos.js (25 items, 6 phases, based on arrival date 8/22)

### Frontend
- New pages: HomePage, ShoppingPage (extracted from App), TodoList, TodoItem, TodoForm
- App.jsx refactored with state-based routing (home/list/todos)
- TodoList: chronological flat list sorted by due_date → due_time → sort_order
- TodoItem: checkbox toggle, expand/collapse for notes, optimistic update
- TodoForm: modal with name, date (native picker), time (native picker), notes
- CSS: home-page, todo-list, todo-item, todo-row, datetime-row styles
- 0 new dependencies (pure React + Vite + Supabase)

## `2026-08-05 14:23` - Design: 抵日待辦事項清單（Todo Checklist）

### Design
- New design spec: docs/specs/2026-08-05-todo-checklist-design.md
- 新增兩個頁面：HomePage（2 按鈕導航）+ 抵日待辦清單（日期排序 checklist）
- 導航採用 state-based 切換，無新依賴（不用 react-router）
- New `todos` table: name, completed, due_date, due_time, sort_order, notes, timestamps
- RLS 全放行（同 items 表），靠網址保密
- Native HTML date/time picker（無第三方 library）
- 種子資料 ~25 筆，以抵達日 8/22 為基準推算 6 階段日期
- 已確認 UI 設計（HomePage / TodoList / TodoItem / TodoForm）

## `2026-07-28 12:00` - Phase 1: Foundation + Frontend + Infrastructure

### Planning & Research
- Background: Hong Kong to Japan move, furniture/appliance shopping list
- Web search for Japanese living essentials (一人暮らし必備清單)
- Design spec: docs/specs/2026-07-28-furniture-checklist-design.md
- Tech stack: React + Vite / Supabase / Vercel
- Categories: 大型家具家電 / 生活必須 / 之後再買
- Status: 未買 / 已買
- No auth (URL secrecy), dark theme, mobile-first

### Repo & Infrastructure
- GitHub repo created: jimmkuo/moving_jp
- Initial commit: design spec, README, CHANGELOG, .gitignore
- Supabase project: cmpfbfqblrukbwkrkuba
- Database migration: items table (UUID, name, category, status, url, price, length_cm, width_cm, height_cm, comment, timestamps)
- RLS policies: public select/insert/update/delete (URL secrecy)
- GRANT: SELECT, INSERT, UPDATE, DELETE ON items TO anon
- Vercel project: jimmy-kuos-projects/moving_jp
- Vercel env vars: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
- Vercel auto-deploy on push enabled

### Frontend
- React + Vite scaffolded (vite.config.js, index.html, package.json)
- Dark theme CSS (--bg: #0f0f0f, accent: #60a5fa)
- Components:
  - FilterBar: category tabs (全部/大型家具家電/生活必須/之後再買) + status filter (全部/未買/已買)
  - ItemCard: collapse/expand, checkbox toggle, name/badge/price, detail view (URL, dimensions, comment, edit/delete)
  - ItemForm: modal with all fields (name, category, price, URL, L/W/H, comment), add/edit modes
  - App: CRUD via supabase-js, optimistic updates, loading/empty states
- Mobile responsive (FAB button, stacked cards, slide-up modal)

### Data
- Seed script created and executed
- 43 items inserted across 3 categories:
  - 大型家具家電 (14): microwave, fridge, washer, bed, mattress, desk, chair, TV, sofa, dining table, wardrobe, curtains, lighting, AC
  - 生活必須 (17): rice cooker, kettle, oven, vacuum, hair dryer, iron, dishes, pots, knife, trash bins, bath rack, towels, pillows, desk lamp, router, extension cord, computer desk
  - 之後再買 (12): coffee machine, air purifier, humidifier, dehumidifier, futon dryer, toilet seat, scale, mirror, decor, plants, emergency kit, bicycle

### AGENTS.md
- housekeep rule added: commit locally, ask permission before push/deploy
- Installed tools documented: GitHub CLI, Vercel CLI, Node.js

## `2026-07-28 16:00` - Phase 2: Categories Refactor + Bugfixes

### Categories
- Renamed `生活必須` → `消耗品`
- Added `小型家電`, `生活用品`
- Updated CHECK constraint in migration
- Seed data updated to match new categories

### Bugfixes
- Edit save changed to optimistic update (immediate UI update, background sync)
- iOS Safari input zoom fixed (font-size: 16px on all form elements)

### Housekeeping
- Migration file renamed to `001-migration.sql` with prefix
- Desktop shortcut created at `Desktop/migration/moving_jp_supabase.lnk`
- AGENTS.md: added migration rule, changelog rule (date+time per block), housekeep push/deploy permission rule

## `2026-08-01 15:52` - Fix: Category Select Invalid Default

### Bugfix
- Fixed `新增失敗: violates check constraint "items_category_check"` on new item creation
- Root cause: ItemForm defaulted category to `生活必須` which no longer exists in the CHECK constraint (renamed to `消耗品` in migration)
- Fix: default category now empty, select has a disabled placeholder option `請選擇以下` with `required`, forcing a valid category choice