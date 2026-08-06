# Todo List Location 屬性設計

日期：2026-08-06
專案：moving_jp
狀態：已批准

## 背景

抵日待辦清單（todos）目前只有日期/時間/備註，但多數待辦（市役所登錄、銀行開戶、郵局領件等）都需要到特定地點辦理。使用者需要在每個待辦上記住「要去哪裡辦」。

## 需求

1. **location（地址）**：必填自由文字，如「渋谷区役所 3F」、「新宿郵便局」。
2. **map_url（Google Maps 連結）**：選填，貼上 Google Maps URL，方便一鍵導航。
3. **純顯示**：不做分組、不篩選、不排序，排序邏輯維持不變（due_date → due_time → sort_order → created_at）。
4. 現有 25 筆種子資料設為預設值 `'未指定'`，之後可在 UI 編輯。

## 資料庫變更

Migration：`supabase/003-todos-location.sql`

```sql
ALTER TABLE todos ADD COLUMN location TEXT NOT NULL DEFAULT '未指定';
ALTER TABLE todos ADD COLUMN map_url TEXT;
```

- `location`：TEXT NOT NULL，DEFAULT `'未指定'`（新增時前端必填，但 DB 層有預設值保護既有資料與 API 呼叫）
- `map_url`：TEXT 可為 NULL
- RLS / GRANT 不受影響（新增欄位自動在現有 policy 範圍內）
- 不需要 seed 更新（舊資料自動獲得預設值）

## 前端變更

### TodoForm（src/pages/TodoForm.jsx）

- 在「名稱」之後、「日期/時間」之前新增：
  - `location`：文字輸入框，`required`
  - `map_url`：文字輸入框，placeholder 提示「https://maps.google.com/...」（選填）
- form state 初始化加入 `location`、`map_url`

### TodoItem（src/pages/TodoItem.jsx）

- 展開的 detail 區塊，在「備註」之前新增：
  - 地址行：label「地點」＋ location 文字
  - 若有 `map_url`：顯示連結按鈕「地圖」，`<a href={item.map_url} target="_blank" rel="noopener noreferrer">`，另開分頁
- 收合狀態不顯示 location（維持目前精簡的 row 設計）

### TodoList（src/pages/TodoList.jsx）

- 查詢已是 `select('*')`，自動包含新欄位，無需修改
- `sanitize` 增加 `map_url: form.map_url === '' ? null : form.map_url`（對齊既有 due_date/due_time 模式）
- location 必填由 TodoForm 的 required 處理，不需要在 TodoList 增加邏輯

### CSS（src/App.css）

- 新增 `location` 相關樣式（detail-row 已有現成 class 可沿用；地圖連結按鈕可沿用 `btn-edit` 風格或新增 `.btn-map`）

## 不變事項

- 排序邏輯：due_date → due_time → sort_order → created_at
- 購物清單（items 表）不受影響
- 無新依賴、無新增頁面
- RLS 全放行政策不變

## 驗證

1. `npm run build` 通過
2. 手動驗證（dev server）：
   - 新增待辦：location 留空無法送出（required）
   - 新增待辦帶 location + map_url：展開顯示地址與可點擊地圖連結（另開分頁）
   - 新增待辦僅帶 location（map_url 留空）：不顯示地圖按鈕
   - 編輯既有項目：可修改 location / map_url
   - 既有資料（migration 後）：顯示「未指定」
3. Supabase 執行 migration 後確認欄位存在

## 本次不做（YAGNI）

- 依 location 分組/篩選/排序
- location 選單（預設常用地點清單）
- 從地址自動產生 Google Maps 連結
- map_url 格式驗證
