import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, X } from 'lucide-react';
import type { QuestionRecord } from '../types/board';
import { formatThaiDate, generateAutoId, getTodayIsoDate } from '../lib/formatters';
import { showValidationWarning } from '../lib/alerts';

interface QuestionModalProps {
  isOpen: boolean;
  editingQuestion: QuestionRecord | null;
  onClose: () => void;
  onSave: (payload: QuestionRecord, isEdit: boolean) => Promise<boolean>;
}

export function QuestionModal({
  isOpen,
  editingQuestion,
  onClose,
  onSave,
}: QuestionModalProps) {
  const [question, setQuestion] = useState('');
  const [fullname, setFullname] = useState('');
  const [notedate, setNotedate] = useState(getTodayIsoDate());
  const [idquest, setIdquest] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingQuestion) {
      setIdquest(editingQuestion.idquest);
      setQuestion(editingQuestion.question);
      setFullname(editingQuestion.fullname);
      setNotedate(editingQuestion.notedate || getTodayIsoDate());
    } else {
      setIdquest(generateAutoId());
      setQuestion('');
      setFullname('');
      setNotedate(getTodayIsoDate());
    }
  }, [isOpen, editingQuestion]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const isEdit = Boolean(editingQuestion);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const missingFields: string[] = [];
    if (!question.trim()) {
      missingFields.push('คำถาม/ข้อเสนอแนะ');
    }
    if (!fullname.trim()) {
      missingFields.push('ผู้ตั้งกระทู้');
    }

    if (missingFields.length > 0) {
      await showValidationWarning(missingFields);
      return;
    }

    // Generate a fresh yyMMddHHmmss ID right at submission time for new threads
    const finalIdquest = isEdit ? idquest : generateAutoId();
    const finalNotedate = isEdit ? notedate || getTodayIsoDate() : getTodayIsoDate();

    setSubmitting(true);
    try {
      const ok = await onSave(
        {
          idquest: finalIdquest,
          question: question.trim(),
          notedate: finalNotedate,
          fullname: fullname.trim(),
        },
        isEdit
      );
      if (ok) {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F241D]/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#CBE4D7] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E3F0E9] bg-gradient-to-r from-[#EAF7F0] to-[#F4FBF7] px-6 py-4">
          <h2 id="question-modal-title" className="text-lg font-bold text-[#142922]">
            {isEdit ? 'แก้ไขกระทู้คำถาม' : 'ตั้งกระทู้ใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="ปิดหน้าต่าง"
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-[#4D6B60] transition-colors hover:bg-[#DFF2E7] hover:text-[#142922]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
          {/* Hidden automatic idquest field (yyMMddHHmmss) */}
          <input type="hidden" name="idquest" value={idquest} readOnly />

          {/* Automatic Date Display */}
          <div>
            <label
              htmlFor="quest-notedate"
              className="block text-sm font-semibold text-[#234136]"
            >
              วันที่บันทึก (อัตโนมัติ)
            </label>
            <div className="relative mt-1.5">
              <Calendar
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E7D71]"
                aria-hidden="true"
              />
              <input
                id="quest-notedate"
                name="notedate"
                type="text"
                readOnly
                value={`${formatThaiDate(notedate)} (${notedate})`}
                className="min-h-[44px] w-full cursor-default rounded-lg border border-[#D7EAE0] bg-[#F4FAF6] py-2.5 pl-9 pr-3.5 text-sm text-[#426055] tabular-nums focus:outline-none"
              />
            </div>
          </div>

          {/* Field: question */}
          <div>
            <label
              htmlFor="quest-question"
              className="block text-sm font-semibold text-[#234136]"
            >
              คำถาม/ข้อเสนอแนะ <span className="text-[#BE123C]">*</span>
            </label>
            <textarea
              id="quest-question"
              name="question"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="พิมพ์คำถาม ข้อสงสัย หรือข้อเสนอแนะสำหรับหอผู้ป่วยศัลยกรรมกระดูก..."
              className="mt-1.5 w-full rounded-lg border border-[#C6E1D3] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#142922] placeholder:text-[#829E93] transition-colors focus:border-[#1F7A5C] focus:outline-none focus:ring-2 focus:ring-[#1F7A5C]/20"
            />
          </div>

          {/* Field: fullname */}
          <div>
            <label
              htmlFor="quest-fullname"
              className="block text-sm font-semibold text-[#234136]"
            >
              ผู้ตั้งกระทู้ <span className="text-[#BE123C]">*</span>
            </label>
            <input
              id="quest-fullname"
              name="fullname"
              type="text"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              placeholder="ระบุชื่อ-นามสกุล หรือหน่วยงาน"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#C6E1D3] bg-white px-3.5 py-2.5 text-sm text-[#142922] placeholder:text-[#829E93] transition-colors focus:border-[#1F7A5C] focus:outline-none focus:ring-2 focus:ring-[#1F7A5C]/20"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-[#E6F2EC] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[44px] cursor-pointer rounded-lg border border-[#CBE4D7] bg-white px-4 py-2 text-sm font-medium text-[#3C5A4F] transition-colors hover:bg-[#F3FAF6] whitespace-nowrap shrink-0"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] cursor-pointer rounded-lg bg-[#1F7A5C] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#18634A] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isEdit ? 'บันทึกการแก้ไข' : 'บันทึกกระทู้'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
