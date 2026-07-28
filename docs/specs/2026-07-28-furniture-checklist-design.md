# Design Spec: 日本搬家購物清單

**Date**: 2026-07-28
**Status**: Design Approved

---

## 1. Purpose

建立一個隨時可用手機/電腦查閱的購物清單，管理從香港搬到日本初期需購買的家具與家電。

## 2. User Requirements

- 分類管理：大型家具家電 / 生活必須 / 之後再買
- 購買狀態：未買 / 已買
- 每個商品可記錄：名稱、分類、網址、價格、尺寸(LxWxH)、備註
- 手機可用，在家或外出皆可操作
- 靠網址保密（無需登入）

## 3. Architecture

```
[React + Vite SPA] --supabase-js--> [Supabase PostgreSQL]
        |
   [Vercel Hosting]
```

## 4. Database Schema

### `items` table

| Column      | Type        | Constraint                              | Description       |
|-------------|-------------|-----------------------------------------|-------------------|
| `id`        | UUID        | PK, DEFAULT gen_random_uuid()           | 主鍵              |
| `name`      | TEXT        | NOT NULL                                | 商品名稱           |
| `category`  | TEXT        | CHECK('大型家具家電','生活必須','之後再買')| 分類              |
| `status`    | TEXT        | CHECK('未買','已買') DEFAULT '未買'      | 購買狀態           |
| `url`       | TEXT        |                                         | 商品網址           |
| `price`     | TEXT        |                                         | 價格（自由格式）    |
| `length_cm` | NUMERIC     |                                         | 長度(cm)           |
| `width_cm`  | NUMERIC     |                                         | 寬度(cm)           |
| `height_cm` | NUMERIC     |                                         | 高度(cm)           |
| `comment`   | TEXT        |                                         | 任意備註           |
| `created_at`| TIMESTAMPTZ | DEFAULT NOW()                           | 建立時間           |
| `updated_at`| TIMESTAMPTZ | DEFAULT NOW()                           | 更新時間           |

### RLS Policy

- `SELECT` — allow all (public)
- `INSERT` — allow all (public)
- `UPDATE` — allow all (public)
- `DELETE` — allow all (public)

Security via URL secrecy. No auth required.

## 5. Frontend Components

```
App
├── FilterBar     — 分類 tabs + 狀態 toggle
├── ItemList      — 商品清單
│   └── ItemCard  — 單一商品（展開/折疊詳細）
└── ItemForm      — 新增/編輯表單（Modal）
```

### Views

| View            | Description                                      |
|-----------------|--------------------------------------------------|
| Table View      | 表格模式，欄位：checkbox, Name, Category, Price, Dim, URL, Comment |
| Add Item        | 彈出表單，所有欄位可手動輸入                      |
| Edit Item       | 點擊展開/編輯按鈕進入編輯模式                     |

### Mobile Design

- Fixed bottom FAB button for adding items
- Item cards stack vertically
- Horizontal scrollable category filter tabs
- Status toggle at top

## 6. Seed Data: 日本必買家具家電清單

### 大型家具家電

| 商品           | 日本的注意事項                                    |
|----------------|--------------------------------------------------|
| 微波爐          | 日文介面、サイズ小。100V。日本買較划算              |
| 雪櫃           | 日本常見150~250L單身用、考慮搬進房大小               |
| 洗衣機          | 5~6kg適合單身、注意防水盤大小、排水方式              |
| 床架/床褥       | 日本常見單人尺寸(97x195cm)、IKEA/Nitori都有         |
| 書枱           | 配合房間大小、ローテーブルor一般卓                   |
| 辦公椅          | 在家工作必備                                      |
| 電視           | BicCamera/Yodobashi購買、100V                      |
| 梳化           | 二手的常用Sayonara Sale、無印良品/Nitori           |
| 飯枱           | 細單位可用摺疊式                                   |
| 衣櫃/收納櫃     | 看房間是否已有收納                                  |
| 窗簾           | 一定要有（隱私+光線），日本窗Size不同香港             |
| 照明灯         | 日本租房大多無照明、要自己買                         |
| 暖氣/冷氣機     | 很多租房已附、確認後再看需不需要買                    |

### 生活必須

| 商品           | 日本的注意事項                                    |
|----------------|--------------------------------------------------|
| 飯煲           | 3合size、日本飯煲品質好、100V                      |
| 電水煲          | ティファール/象印、比香港便                         |
| 多士爐          | 小烤箱常見、焼き魚/餅也可用                         |
| 掃除機          | スティック型適合細單位、10,000円起                   |
| 風筒           | 香港電壓不同建議日本買、Panasonic主流                |
| 燙斗/衣物蒸氣機  | Panasonic手持式流行                                |
| 碗碟餐具        | 100円店/Daiso/ニトリ 可攪掂基本                    |
| 煮食用具(鍋/pan) | ニトリ/IKEA                                        |
| 基本刀具        | 菜切包丁+まな板                                    |
| 垃圾桶          | 日本垃圾分類嚴格、需分類用垃圾桶                      |
| 浴室用品架      | 日本浴室通常細                                      |
| 毛巾/浴巾       | ニトリ/無印良品                                     |
| 枕頭+被         | 日本Size不同（掛け布団/敷き布団）                    |
| 書枱灯          | 集中照明                                          |
| Router         | SoftBank光/回線+無線LAN                            |
| 拖板           | 日本100V、A型插頭                                 |

### 之後再買

| 商品           | 日本的注意事項                                    |
|----------------|--------------------------------------------------|
| 咖啡機          | 看咖啡習慣                                        |
| 空氣清新機      | 花粉症對策、Daikin/Sharp                           |
| 加濕器          | 冬天乾燥                                          |
| 抽濕機          | 梅雨對策                                          |
| 布団乾燥機       | 不能曬被時的替代方案                                |
| 免治馬桶座       | TOTO大牌子、要合馬桶Size                            |
| 電子磅          | 基本健康管理                                      |
| 鏡子(全身鏡)    | 實用但非緊急                                       |
| 裝飾/掛牆       | 慢慢來                                            |
| 植物           | 通販/IKEA                                         |
| 防災包          | 日本必備（地震）、ホームセンター有售                 |
| 單車           | 視地區是否需要、要登錄防犯                           |

## 7. Deployment

- **Vercel** (free tier) connected to GitHub repo
- Auto-deploy on push to `main`
- Public URL serves as the "secret link"

## 8. Local Setup

```bash
git clone <repo>
cd moving_jp
cp .env.example .env   # fill in Supabase URL + anon key
npm install
npm run dev
```

## 9. Open Questions

- URL 自動擷取功能（V2）：嘗試從商品網址提取 name/price/image
- 截圖上傳功能（V2）：手機截圖自動解析
