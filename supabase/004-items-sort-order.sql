-- items table: 新增 sort_order（拖曳排序鍵，全域序列）
ALTER TABLE items ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- 現有資料依 created_at 舊→新 依序編號
UPDATE items SET sort_order = sub.rn
FROM (SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) AS rn FROM items) sub
WHERE items.id = sub.id;
