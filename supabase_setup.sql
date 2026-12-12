-- ============================================================================
-- Web Board หอผู้ป่วยศัลยกรรมกระดูก รพ.พัทลุง
-- สคริปต์สร้างตาราง เปิดสิทธิ์เข้าถึง Schema & Table และตั้งค่า RLS Policy
-- รันสคริปต์นี้ใน Supabase Dashboard > SQL Editor
-- ============================================================================

-- 1. สร้างตาราง tblquest (ตารางตั้งกระทู้) หากยังไม่มี
CREATE TABLE IF NOT EXISTS public.tblquest (
  idquest VARCHAR(20) PRIMARY KEY,
  question TEXT NOT NULL,
  notedate DATE NOT NULL DEFAULT CURRENT_DATE,
  fullname VARCHAR(255) NOT NULL
);

-- 2. สร้างตาราง tblans (ตารางตอบกระทู้) หากยังไม่มี
CREATE TABLE IF NOT EXISTS public.tblans (
  idans VARCHAR(20) PRIMARY KEY,
  idquest VARCHAR(20) NOT NULL REFERENCES public.tblquest(idquest) ON DELETE CASCADE,
  ans TEXT NOT NULL,
  notedate DATE NOT NULL DEFAULT CURRENT_DATE,
  ansname VARCHAR(255) NOT NULL
);

-- สร้าง Index เพื่อให้ค้นหาและเชื่อมโยงกระทู้-คำตอบได้รวดเร็ว
CREATE INDEX IF NOT EXISTS idx_tblans_idquest ON public.tblans(idquest);
CREATE INDEX IF NOT EXISTS idx_tblquest_notedate ON public.tblquest(notedate DESC);
CREATE INDEX IF NOT EXISTS idx_tblans_notedate ON public.tblans(notedate DESC);

-- 3. เปิดสิทธิ์เข้าถึง Schema public และตาราง tblquest, tblans (เพิ่ม ลบ แก้ไข ค้นหา)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tblquest TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tblans TO anon, authenticated;

-- 4. เปิดใช้งาน Row Level Security (RLS)
ALTER TABLE public.tblquest ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tblans ENABLE ROW LEVEL SECURITY;

-- 5. ลบ Policy เดิม (ถ้ามี) เพื่อป้องกันชื่อซ้ำ
DROP POLICY IF EXISTS "Allow public select on tblquest" ON public.tblquest;
DROP POLICY IF EXISTS "Allow public insert on tblquest" ON public.tblquest;
DROP POLICY IF EXISTS "Allow public update on tblquest" ON public.tblquest;
DROP POLICY IF EXISTS "Allow public delete on tblquest" ON public.tblquest;

DROP POLICY IF EXISTS "Allow public select on tblans" ON public.tblans;
DROP POLICY IF EXISTS "Allow public insert on tblans" ON public.tblans;
DROP POLICY IF EXISTS "Allow public update on tblans" ON public.tblans;
DROP POLICY IF EXISTS "Allow public delete on tblans" ON public.tblans;

-- 6. ตั้งค่า RLS Policy สำหรับตาราง tblquest (ค้นหา เพิ่ม แก้ไข ลบ)
CREATE POLICY "Allow public select on tblquest"
  ON public.tblquest FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert on tblquest"
  ON public.tblquest FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update on tblquest"
  ON public.tblquest FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete on tblquest"
  ON public.tblquest FOR DELETE
  TO anon, authenticated
  USING (true);

-- 7. ตั้งค่า RLS Policy สำหรับตาราง tblans (ค้นหา เพิ่ม แก้ไข ลบ)
CREATE POLICY "Allow public select on tblans"
  ON public.tblans FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert on tblans"
  ON public.tblans FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update on tblans"
  ON public.tblans FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete on tblans"
  ON public.tblans FOR DELETE
  TO anon, authenticated
  USING (true);
