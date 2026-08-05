# Design Spec: 抵日待辦事項清單（Todo Checklist）

**Date**: 2026-08-05
**Status**: Design Approved
**Related**: docs/specs/2026-07-28-furniture-checklist-design.md

---

## 1. Purpose

在既有搬家購物清單之外，新增兩個頁面：

1. 首頁（HomePage）：兩個按鈕分別導向「購物清單」與「抵日待辦事項」
2. 抵日待辦事項清單：以日期排序的 checklist，協助使用者依序完成「抵達日本後」的行政與生活流程

核心情境：日本的行政與商業流程極度講求順序（A 沒辦好無法辦 B），清單需呈現清楚的時間軸。

---

## 2. User Requirements

- 首頁：2 個大按鈕（購物清單 / 抵日待辦事項）
- TODAY 清單為 checkbox 形式，可勾選完成
- 可新增 / 編輯 / 刪除 TODAY 項目
- 不使用 price / size 屬性，改為 date（日期）+ time（時間，可選）
- date / time 需「易於選擇」而非手動輸入整數 → 使用 Native HTML date/time picker
- 主頁需清楚呈現時間軸：項目按日期+時間排序，日期時間顯示在每項旁
- 每項可填註記（notes）
- 種子資料涵蓋 6 個階段，以抵達日 2026-08-22（晚間）為基準推算日期

---

## 3. 核心前後順序邏輯（強依賴關聯）

```
【住所登記】（在留卡印上地址）
   ↓
【申辦日本手機門號】（需護照 + 有地址的在留卡）
   ↓
【郵局銀行開戶】（需在留卡 + 日本手機門號）
   ↓
【簽約寬頻 / 家電配送 / 信用卡 / 電子支付】（需銀行帳戶 + 手機門號）
```

6 個階段：

| 階段 | 時間點 |
|------|--------|
| 第一階段：出發前 | 8/8（出發前 1~2 週） |
| 第二階段：抵達機場當下 | 8/22（抵達日） |
| 第三階段：抵達第 1~2 天 | 8/23 |
| 第四階段：抵達第 2~4 天 | 8/23~8/25 |
| 第五階段：抵達第 3~7 天 | 8/27 |
| 第六階段：抵達第 2 週內 | 8/30 |

---

## 4. Architecture

沿用既有架構：React + Vite SPA，Supabase 後端，Vercel Hosting。

```
[React + Vite SPA] --supabase-js--> [Supabase PostgreSQL]
        |
   [Vercel Hosting]
```

無新依賴。導航採用 state-based 切換（不需 react-router）。

---

## 5. File Structure

```
moving_jp/
├── src/
│   ├── App.jsx              # 修改：加入 page state 路由
│   ├── App.css              # 修改：加入新元件樣式
│   ├── lib/supabase.js      # 不變
│   ├── pages/
│   │   ├── HomePage.jsx     # 新增：首頁 2 按鈕
│   │   ├── ShoppingPage.jsx # 新增：現有 App.jsx 內容搬移 + 返回鈕
│   │   ├── TodoList.jsx     # 新增：TODO 清單主頁（日期排序）
│   │   ├── TodoItem.jsx     # 新增：單一項目（勾選/展開/備註）
│   │   └── TodoForm.jsx     # 新增：新增/編輯 modal（date+time+notes）
│   └── components/          # 不變（購物清單元件）
├── supabase/
│   └── 002-todos.sql        # 新建：todos 表 + 種子日期欄位 + RLS
├── scripts/
│   └── seed-todos.js        # 新建：種子資料腳本
```

---

## 6. Database Schema — `todos` table

```sql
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

ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_select" ON todos FOR SELECT USING (true);
CREATE POLICY "public_insert" ON todos FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON todos FOR UPDATE USING (true);
CREATE POLICY "public_delete" ON todos FOR DELETE USING (true);
```

| Column | Type | Purpose |
|--------|------|---------|
| `id` | UUID PK | 主鍵 |
| `name` | TEXT | 待辦事項名稱 |
| `completed` | BOOLEAN | 勾選完成狀態，預設 FALSE |
| `due_date` | DATE | 日期（`<input type="date">`） |
| `due_time` | TIME | 時間（`<input type="time">`），可為 NULL |
| `sort_order` | INTEGER | 同日期/時間內的排序微調 |
| `notes` | TEXT | 備註/註記（自由輸入） |
| `created_at`, `updated_at` | TIMESTAMPTZ | 時間戳 |

排序規則：`due_date` ASC → `due_time` ASC NULLS LAST → `sort_order` ASC → `created_at` ASC

RLS 策略與 `items` 相同（全放行），靠網址保密。

---

## 7. Frontend Components

### App.jsx（修改）

`page` state：`'home'` / `'list'` / `'todos'`。根據 state 渲染對應頁面。

```
App
└── page === 'home'  → HomePage
    page === 'list'  → ShoppingPage
    page === 'todos' → TodoList
```

### HomePage

兩個大按鈕，垂直置中排列，深色主題延續既有風格。

```
┌─────────────────────────┐
│      🏠 搬家必備工具      │
│                         │
│  ┌───────────────────┐  │
│  │  📋 購物清單       │  │  → page: 'list'
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │  ✅ 抵日待辦事項    │  │  → page: 'todos'
│  └───────────────────┘  │
└─────────────────────────┘
```

### ShoppingPage（搬移現有 App.jsx 內容）

內容與現有完全相同，僅在 header 增加「← 返回」按鈕回到首頁。

### TodoList

```
┌─────────────────────────────────┐
│  ← 返回    抵日待辦事項     ＋  │  ← header: 返回 + 標題 + FAB
├─────────────────────────────────┤
│  ☐ 預約瓦斯開栓立會    8/8      │  ← flat list，按日期排序
│  ☐ 申請資格外活動許可   8/8      │
│  ☑ 領取在留卡          8/22     │  ← 已完成：灰底 + 刪除線
│  ☐ 住民登錄（區役所）   8/23 AM  │  ← 顯示時間（若有）
│  ...                             │
└─────────────────────────────────┘
```

- 每列：checkbox + 名稱 + 日期(時間)
- 已完成項目：灰底 + 刪除線
- 點擊展開詳細（notes），可編輯/刪除
- 右下角 `+` FAB 開啟 TodoForm
- 排序：`due_date` ASC → `due_time` ASC → `sort_order` ASC

### TodoItem（展開狀態）

```
┌─────────────────────────────────┐
│  ☐ 住民登錄（區役所）   8/23 AM  │  ← 主列（點擊展開/折疊）
│  ─────────────────────────────  │
│  備註：帶護照+在留卡，14:00前到   │  ← notes 內容
│  [編輯] [刪除]                   │  ← 操作按鈕
└─────────────────────────────────┘
```

### TodoForm（新增/編輯 Modal）

- 名稱（必填，text input）
- 日期（`<input type="date">`，可選）
- 時間（`<input type="time">`，可選）
- 備註（textarea）
- 編輯模式預填既有資料，按鈕為「更新」

---

## 8. Seed Data（~25 筆，以 8/22 抵達日推算）

| # | 事項 | 日期 | 時間 | 備註 |
|---|------|------|------|------|
| 1 | 預約瓦斯開栓立會 | 8/8 | — | 都市瓦斯/丙烷必須專人到場，沒預約入住前無熱水 |
| 2 | 申請資格外活動許可申請書 | 8/8 | — | 如有打工，事先下載印出填妥 |
| 3 | 準備別送品申告書一式兩份 | 8/8 | — | 提前填好兩份紙本 |
| 4 | 準備印章 | 8/8 | — | 12mm 圓形木頭印章，姓氏/全名皆可，不可橡皮章 |
| 5 | 準備現金 10~20 萬日幣 | 8/8 | — | 開戶前無法轉帳，初期許多地方只收現金 |
| 6 | 買好 7~14 天日本網卡 | 8/8 | — | eSIM 或 SIM 卡，過渡期網路 |
| 7 | 領取在留卡 & 蓋打工許可章 | 8/22 | — | 出示護照與簽證，當場領取在留卡 |
| 8 | 海關走人工通道蓋別送品申告書 | 8/22 | — | 走「有工作人員」通道，遞交兩份申告書 |
| 9 | 取回蓋有海關章的申告書正本 | 8/22 | — | 妥善保存，未來收國際包裹免稅用 |
| 10 | 確認房間燈具水電 | 8/23 | — | 無頂燈請當天去家電賣場/Nitori 購買 |
| 11 | 拉上窗簾 | 8/23 | — | 事先量好尺寸，確保隱私 |
| 12 | 瓦斯專人開栓 | 8/23 | — | 配合事先預約時間，等待熱水開通 |
| 13 | 前往區役所：住民登錄 | 8/23 | 09:00 | 最重要一步！在留卡背面列印日本住址，才能辦手機 |
| 14 | 申辦國民健康保險與年金 | 8/23 | 09:00 | 同場地申請，發健康保險證 |
| 15 | 申請 2~3 份住民票 | 8/23 | 09:00 | 現場自費列印，開戶/簽約/簽工作常需用到 |
| 16 | 申辦日本手機門號 | 8/24 | — | ahamo/LINEMO/UQ/Y!mobile/樂天，取 070/080/090 號碼 |
| 17 | 郵局銀行開戶 | 8/25 | — | ゆうちょ銀行，需在留卡+手機號碼+印章；傳統大銀行通常拒絕 |
| 18 | 申請家用寬頻網路 | 8/27 | — | 光纖須 2~4 週，急用可先辦 5G Home Router |
| 19 | 採購家具與大型家電 | 8/27 | — | Nitori/Bic Camera/Yodobashi/Jimoty，冰箱洗衣機微波爐吹風機 |
| 20 | 綁定 Mobile Suica / PASMO | 8/27 | — | 在手機 Wallet 綁定 |
| 21 | 下載 PayPay 並綁定郵局帳戶 | 8/27 | — | 實名認證 |
| 22 | 確認垃圾分類與投放時間 | 8/30 | — | 依垃圾曆購買指定垃圾袋 |
| 23 | 申請 My Number Card 實體卡 | 8/30 | — | 收到通知書後線上申請 |
| 24 | 通知海外家人寄送別送品包裹 | 8/30 | — | 外箱大字註明「別送品」 |
| 25 | 保管機場蓋章的申告書 | 8/30 | — | 等海關通知時提出 |

---

## 9. Data Flow（CRUD 模式）

沿用既有 shopping list 的 optimistic update 模式：

- **Read**：`supabase.from('todos').select('*').order('due_date').order('due_time').order('sort_order')`
- **Add**：`supabase.from('todos').insert(payload)`，成功後 UI 更新
- **Toggle**：先更新本地 state，再 `update({ completed: next })`，失敗時還原 (revert)
- **Edit**：optimistic update + background sync
- **Delete**：先移除本地 state，再 `delete().eq('id', id)`

---

## 10. V2 Open Questions

- 用抵達日為基準的「相對日期」推算（如「抵達第 3 天」）自動排程
- 過期未完成的項目視覺提醒
- 完成度進度條 / 統計

---

## 11. Local Setup

沿用現有 `.env` + `npm run dev`，不需新增設定。