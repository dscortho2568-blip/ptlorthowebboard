import { Plus } from 'lucide-react';

interface TopBarProps {
  onOpenNewQuestion: () => void;
  onResetToList: () => void;
}

export function TopBar({
  onOpenNewQuestion,
  onResetToList,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#D4E9DE]/90 bg-[#F4FBF7]/90 backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={onResetToList}
          className="cursor-pointer truncate text-left text-base font-bold tracking-tight text-[#142922] transition-colors hover:text-[#1F7A5C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F7A5C] sm:text-lg whitespace-nowrap shrink-0"
        >
          เว็บบอร์ดศัลยกรรมกระดูก รพ.พัทลุง
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3F5C52]"
        >
          <button
            type="button"
            onClick={onResetToList}
            className="cursor-pointer py-1 transition-colors hover:text-[#142922] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            กระทู้ทั้งหมด
          </button>
          <button
            type="button"
            onClick={onOpenNewQuestion}
            className="cursor-pointer py-1 transition-colors hover:text-[#142922] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            ตั้งกระทู้คำถาม
          </button>
        </nav>

        {/* Zone 3: Single primary action CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenNewQuestion}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#1F7A5C] px-3.5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#18634A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F7A5C] sm:px-4 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ตั้งกระทู้ใหม่</span>
          </button>
        </div>
      </div>
    </header>
  );
}
