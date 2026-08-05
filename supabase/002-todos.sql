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
