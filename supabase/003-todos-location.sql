-- todos table: 新增 location（辦事地址）與 map_url（Google Maps 連結）
ALTER TABLE todos ADD COLUMN IF NOT EXISTS location TEXT NOT NULL DEFAULT '未指定';
ALTER TABLE todos ADD COLUMN IF NOT EXISTS map_url TEXT;
