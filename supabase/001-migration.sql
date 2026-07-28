-- items table: 家具家電購物清單
CREATE TABLE IF NOT EXISTS items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '消耗品' CHECK (category IN ('大型家具家電', '小型家電', '消耗品', '生活用品', '之後再買')),
  status TEXT NOT NULL DEFAULT '未買' CHECK (status IN ('未買', '已買')),
  url TEXT,
  price TEXT,
  length_cm NUMERIC,
  width_cm NUMERIC,
  height_cm NUMERIC,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: 靠網址保密，全放行
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_select" ON items FOR SELECT USING (true);
CREATE POLICY "public_insert" ON items FOR INSERT WITH CHECK (true);
CREATE POLICY "public_update" ON items FOR UPDATE USING (true);
CREATE POLICY "public_delete" ON items FOR DELETE USING (true);

-- Migration: rename 生活必須 → 消耗品, add 小型家電, 生活用品
ALTER TABLE items DROP CONSTRAINT items_category_check;
UPDATE items SET category = '消耗品' WHERE category = '生活必須';
ALTER TABLE items ADD CONSTRAINT items_category_check
  CHECK (category IN ('大型家具家電', '小型家電', '消耗品', '生活用品', '之後再買'));
