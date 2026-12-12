import { MessageSquare, Plus, RefreshCw, Search, X } from 'lucide-react';
import type { QuestionRecord, ThreadFilter } from '../types/board';
import { extractTimeFromId, formatThaiDate } from '../lib/formatters';

interface ThreadListProps {
  questions: QuestionRecord[];
  answerCountMap: Record<string, number>;
  adminAnsweredMap: Record<string, boolean>;
  selectedId: string | null;
  searchQuery: string;
  filter: ThreadFilter;
  loading: boolean;
  errorMessage: string | null;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onFilterChange: (filter: ThreadFilter) => void;
  onSelectThread: (idquest: string) => void;
  onRefresh: () => void;
  onOpenNewQuestion: () => void;
}

export function ThreadList({
  questions,
  answerCountMap,
  adminAnsweredMap,
  selectedId,
  searchQuery,
  filter,
  loading,
  errorMessage,
  onSearchChange,
  onSearchSubmit,
  onFilterChange,
  onSelectThread,
  onRefresh,
  onOpenNewQuestion,
}: ThreadListProps) {
  return (
    <section
      aria-label="รายการกระทู้ทั้งหมด"
      className="flex flex-col overflow-hidden rounded-2xl border border-[#D4E9DE] bg-white"
    >
      {/* Search & Filter Controls */}
      <div className="border-b border-[#E3F0E9] bg-[#F8FCFA] p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#648277]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาคำถาม, ผู้ตั้งกระทู้, วันที่..."
              aria-label="ค้นหากระทู้"
              className="min-h-[42px] w-full rounded-lg border border-[#CDE4D8] bg-white py-2 pl-9 pr-9 text-sm text-[#142922] placeholder:text-[#7B988D] transition-colors focus:border-[#1F7A5C] focus:outline-none focus:ring-2 focus:ring-[#1F7A5C]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-[#648277] hover:bg-[#EDF7F2] hover:text-[#142922]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="โหลดข้อมูลล่าสุด"
            aria-label="รีเฟรชรายการกระทู้"
            className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-lg border border-[#CDE4D8] bg-white text-[#3F5C52] transition-colors hover:bg-[#EDF7F2] hover:text-[#142922] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </form>

        {/* Segmented Filter Control */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="กรองสถานะกระทู้"
            className="inline-flex items-center gap-1 rounded-lg bg-[#E9F5EE] p-1"
          >
            {(
              [
                { key: 'all', label: 'ทั้งหมด' },
                { key: 'answered', label: 'ตอบแล้ว' },
                { key: 'unanswered', label: 'รอคำตอบ' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onFilterChange(tab.key)}
                  className={`min-h-[34px] cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#142922] shadow-xs'
                      : 'text-[#4C6B60] hover:text-[#142922]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-[#5E7B70] tabular-nums whitespace-nowrap shrink-0">
            แสดง {questions.length} รายการ
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-h-[680px] flex-1 overflow-y-auto">
        {loading && questions.length === 0 ? (
          <div className="divide-y divide-[#E9F3EE]" aria-label="กำลังโหลดรายการกระทู้">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="animate-pulse px-4 py-4">
                <div className="h-4 w-4/5 rounded bg-[#E6F3EC]" />
                <div className="mt-2 h-4 w-3/5 rounded bg-[#EEF7F2]" />
                <div className="mt-3 flex gap-3">
                  <div className="h-3 w-24 rounded bg-[#EDF6F1]" />
                  <div className="h-3 w-20 rounded bg-[#EDF6F1]" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-[#9F1239]">ไม่สามารถโหลดข้อมูลกระทู้ได้</p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#576E66]">
              {errorMessage}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#1F7A5C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#18634A] whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ลองใหม่อีกครั้ง</span>
              </button>
            </div>
          </div>
        ) : questions.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <MessageSquare
              className="mx-auto h-9 w-9 text-[#97C4B0]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[#1E3B31]">
              {searchQuery || filter !== 'all'
                ? 'ไม่พบกระทู้ที่ตรงกับเงื่อนไขการค้นหา'
                : 'ยังไม่มีกระทู้ในระบบ'}
            </p>
            <p className="mt-1 text-xs text-[#5E7B70]">
              {searchQuery || filter !== 'all'
                ? 'ลองเปลี่ยนคำค้นหาหรือเลือกตัวกรอง "ทั้งหมด"'
                : 'เริ่มต้นตั้งคำถามหรือข้อเสนอแนะแรกสำหรับหอผู้ป่วยศัลยกรรมกระดูก'}
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              {(searchQuery || filter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onFilterChange('all');
                  }}
                  className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border border-[#CDE4D8] bg-white px-4 py-2 text-xs font-medium text-[#304D43] hover:bg-[#F3FAF6] whitespace-nowrap shrink-0"
                >
                  ล้างการค้นหา
                </button>
              )}
              <button
                type="button"
                onClick={onOpenNewQuestion}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1F7A5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#18634A] whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>ตั้งกระทู้ใหม่</span>
              </button>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-[#E7F2EC]">
            {questions.map((item) => {
              const count = answerCountMap[item.idquest] ?? 0;
              const isBlueHighlight = !adminAnsweredMap[item.idquest];
              const isSelected = selectedId === item.idquest;
              const timeStr = extractTimeFromId(item.idquest);

              return (
                <li key={item.idquest}>
                  <button
                    type="button"
                    onClick={() => onSelectThread(item.idquest)}
                    className={`w-full cursor-pointer px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1F7A5C] ${
                      isSelected ? 'bg-[#E8F6EE]' : 'bg-white hover:bg-[#F5FBF8]'
                    }`}
                  >
                    <p
                      className={`line-clamp-2 text-[15px] leading-relaxed ${
                        isBlueHighlight
                          ? isSelected
                            ? 'font-semibold text-[#1E40AF]'
                            : 'font-medium text-[#1D4ED8]'
                          : isSelected
                            ? 'font-semibold text-[#102920]'
                            : 'font-medium text-[#1A352C]'
                      }`}
                    >
                      {item.question}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#547166]">
                      <span
                        className={`font-medium ${
                          isBlueHighlight ? 'text-[#2563EB]' : 'text-[#2E4D42]'
                        }`}
                      >
                        {item.fullname}
                      </span>
                      <span aria-hidden="true" className="text-[#A4C7B7]">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {formatThaiDate(item.notedate)}
                        {timeStr ? ` (${timeStr})` : ''}
                      </span>
                      <span aria-hidden="true" className="text-[#A4C7B7]">
                        ·
                      </span>
                      <span
                        className={`font-medium tabular-nums ${
                          count > 0 ? 'text-[#15803D]' : 'text-[#B45309]'
                        }`}
                      >
                        {count > 0 ? `ตอบแล้ว ${count} รายการ` : 'รอคำตอบ'}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
