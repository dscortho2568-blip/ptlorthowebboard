import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://gaafhxzknqwoiibjtxgj.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_OeCImAx0Aad-UKijdXMsDw_LV1-HzCf';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export function formatSupabaseError(error: unknown): {
  message: string;
  isPermissionOrSchemaError: boolean;
} {
  if (!error || typeof error !== 'object') {
    return {
      message: 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณาลองใหม่อีกครั้ง',
      isPermissionOrSchemaError: false,
    };
  }

  const err = error as { code?: string; message?: string; details?: string; hint?: string };
  const code = err.code ?? '';
  const raw = err.message ?? 'เกิดข้อผิดพลาดไม่ทราบสาเหตุ';

  if (
    code === '42501' ||
    raw.toLowerCase().includes('row-level security') ||
    raw.toLowerCase().includes('permission denied')
  ) {
    return {
      message:
        'ยังไม่ได้เปิดสิทธิ์เข้าถึงตารางหรือตั้งค่า Row Level Security (RLS) Policy ใน Supabase (รหัส 42501)',
      isPermissionOrSchemaError: true,
    };
  }

  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    raw.toLowerCase().includes('does not exist') ||
    raw.toLowerCase().includes('could not find the table')
  ) {
    return {
      message: 'ไม่พบตาราง tblquest หรือ tblans ในฐานข้อมูล Supabase',
      isPermissionOrSchemaError: true,
    };
  }

  if (code === '23505') {
    return {
      message: 'รหัสอ้างอิงซ้ำกัน กรุณารอสักครู่แล้วกดบันทึกใหม่อีกครั้ง',
      isPermissionOrSchemaError: false,
    };
  }

  if (code === '23503') {
    return {
      message: 'ไม่พบกระทู้ต้นทางที่อ้างอิง (idquest) กรุณารีเฟรชหน้าเว็บแล้วลองใหม่',
      isPermissionOrSchemaError: false,
    };
  }

  return {
    message: raw,
    isPermissionOrSchemaError: false,
  };
}
