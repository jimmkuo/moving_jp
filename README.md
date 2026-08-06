# moving_jp

香港 → 日本搬家管理工具：家具家電購物清單 ＋ 抵日待辦事項清單。

在手機/電腦上隨時查看、新增、標記已購買的家具家電，並依照日期管理抵日後要辦理的事項。

## 功能

### 購物清單（Shopping）
- 分類瀏覽：全部 / 大型家具家電 / 小型家電 / 消耗品 / 生活用品 / 之後再買
- 狀態篩選：全部 / 未買 / 已買
- 新增/編輯/刪除項目，記錄價格、購買連結、尺寸（長寬高）、備註
- 卡片式列表，可展開詳細資訊，勾選即標記已購買（optimistic update）
- 拖曳把手（⠿）隨時調整排列順序，儲存後跨裝置同步
- 種子資料 43 筆日本一人暮らし必備清單

### 抵日待辦清單（Todo Checklist）
- 依日期排序的 checklist：due_date → due_time → sort_order → created_at
- 勾選完成、展開查看備註、新增/編輯事項
- 支援日期（native date picker）與時間（native time picker）
- 種子資料 25 筆，以抵達日為基準推算 6 階段待辦

## Tech Stack

- **Frontend**: React 18 + Vite 6
- **Backend**: Supabase (PostgreSQL, RLS 全放行)
- **Hosting**: Vercel（auto-deploy on push）
- **Authentication**: 無（URL secrecy）

## 資料庫 Schema

### `items` — 購物清單
| column | type | 說明 |
|---|---|---|
| id | UUID PK | |
| name | TEXT NOT NULL | 名稱 |
| category | TEXT | 大型家具家電 / 小型家電 / 消耗品 / 生活用品 / 之後再買 |
| status | TEXT | 未買 / 已買 |
| url | TEXT | 購買連結 |
| price | TEXT | 價格 |
| length_cm / width_cm / height_cm | NUMERIC | 尺寸（cm） |
| comment | TEXT | 備註 |
| sort_order | INTEGER | 拖曳排序鍵（全域序列） |
| created_at / updated_at | TIMESTAMPTZ | 時間戳 |

### `todos` — 抵日待辦
| column | type | 說明 |
|---|---|---|
| id | UUID PK | |
| name | TEXT NOT NULL | 事項名稱 |
| completed | BOOLEAN | 是否完成 |
| due_date | DATE | 截止日期 |
| due_time | TIME | 截止時間 |
| sort_order | INTEGER | 同日內排序 |
| notes | TEXT | 備註 |
| location | TEXT | 辦事地點（必填） |
| map_url | TEXT | Google Maps 連結（選填） |
| created_at / updated_at | TIMESTAMPTZ | 時間戳 |

Migrations 位於 `supabase/`（`001-migration.sql`、`002-todos.sql`、`003-todos-location.sql`、`004-items-sort-order.sql`），Seed scripts 位於 `scripts/`。

## 開發

```bash
npm install        # 安裝依賴
npm run dev        # 啟動開發伺服器
npm run build      # 生產建置
npm run preview    # 預覽 build 結果
```

環境變數（`.env.local`）：

```
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

## Status

- [x] Planning & Design
- [x] Infrastructure Setup (Supabase + Vercel + GitHub)
- [x] Frontend Development
- [x] Deployment
