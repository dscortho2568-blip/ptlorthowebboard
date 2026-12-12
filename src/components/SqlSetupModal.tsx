import { useEffect, useState } from 'react';
import { Check, Copy, Database, X } from 'lucide-react';
import { SUPABASE_SETUP_SQL } from '../lib/sqlSetup';
import { showToast } from '../lib/alerts';

interface SqlSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SqlSetupModal({ isOpen, onClose }: SqlSetupModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopied(true);
      await showToast('คัดลอกสคริปต์ SQL เรียบร้อยแล้ว');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sql-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F241D]/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#CBE4D7] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E3F0E9] bg-gradient-to-r from-[#EAF7F0] to-[#F4FBF7] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#1F7A5C]" aria-hidden="true" />
            <h2 id="sql-modal-title" className="text-base font-bold text-[#142922] sm:text-lg">
              ตั้งค่าสิทธิ์ Schema ตาราง และ RLS Policy (Supabase SQL)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-[#4D6B60] transition-colors hover:bg-[#DFF2E7] hover:text-[#142922]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <ol className="space-y-1.5 text-sm text-[#355348]">
            <li>
              <strong className="text-[#142922]">1.</strong> เปิดโปรเจกต์ Supabase ของคุณ แล้วไปที่เมนู{' '}
              <span className="font-mono font-medium text-[#1F7A5C]">SQL Editor</span>
            </li>
            <li>
              <strong className="text-[#142922]">2.</strong> คัดลอกสคริปต์ SQL ด้านล่างเพื่อสร้างตาราง{' '}
              <span className="font-mono font-medium">tblquest</span>,{' '}
              <span className="font-mono font-medium">tblans</span> เปิดสิทธิ์ (เพิ่ม ลบ แก้ไข ค้นหา) และตั้งค่า Row Level Security (RLS) Policy
            </li>
            <li>
              <strong className="text-[#142922]">3.</strong> กด <strong className="text-[#142922]">Run</strong> จากนั้นกลับมารีเฟรชหน้าเว็บเพื่อใช้งานได้ทันที
            </li>
          </ol>

          <div className="mt-4 overflow-hidden rounded-xl border border-[#CFE6DA] bg-[#132620]">
            <div className="flex items-center justify-between border-b border-[#244238] px-4 py-2.5">
              <span className="font-mono text-xs text-[#A3D4BE]">supabase_setup.sql</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md bg-[#1F7A5C] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#19664C] whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>คัดลอก SQL</span>
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-[420px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[#E2F4EC]">
              <code>{SUPABASE_SETUP_SQL}</code>
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E6F2EC] bg-[#F8FCFA] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] cursor-pointer rounded-lg border border-[#CBE4D7] bg-white px-4 py-2 text-sm font-medium text-[#304D43] hover:bg-[#F1FAF5]"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
