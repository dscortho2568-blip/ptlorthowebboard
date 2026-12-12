import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  MessageSquareText,
  Pencil,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type { AnswerRecord, QuestionRecord } from '../types/board';
import {
  extractTimeFromId,
  formatThaiDate,
  generateAutoId,
  getTodayIsoDate,
} from '../lib/formatters';
import { showValidationWarning } from '../lib/alerts';

interface ThreadDetailProps {
  question: QuestionRecord | null;
  answers: AnswerRecord[];
  onBackMobile: () => void;
  onEditQuestion: (question: QuestionRecord) => void;
  onDeleteQuestion: (question: QuestionRecord) => void;
  onAddAnswer: (payload: AnswerRecord) => Promise<boolean>;
  onUpdateAnswer: (payload: AnswerRecord) => Promise<boolean>;
  onDeleteAnswer: (answer: AnswerRecord) => Promise<void>;
}

export function ThreadDetail({
  question,
  answers,
  onBackMobile,
  onEditQuestion,
  onDeleteQuestion,
  onAddAnswer,
  onUpdateAnswer,
  onDeleteAnswer,
}: ThreadDetailProps) {
  // Add Answer form state
  const [ans, setAns] = useState('');
  const [ansname, setAnsname] = useState('');
  const [submittingNew, setSubmittingNew] = useState(false);

  // Edit Answer inline state
  const [editingIdans, setEditingIdans] = useState<string | null>(null);
  const [editAns, setEditAns] = useState('');
  const [editAnsname, setEditAnsname] = useState('');
  const [submittingEdit, setSubmittingEdit] = useState(false);

  // Reset inline states when switching to another thread
  useEffect(() => {
    setAns('');
    setAnsname('');
    setEditingIdans(null);
    setEditAns('');
    setEditAnsname('');
  }, [question?.idquest]);

  if (!question) {
    return (
      <section
        aria-label="รายละเอียดกระทู้"
        className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#D4E9DE] bg-white px-6 py-16 text-center"
      >
        <MessageSquareText
          className="h-10 w-10 text-[#9BC6B3]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h2 className="mt-4 text-base font-semibold text-[#1E3B31]">
          เลือกกระทู้จากรายการด้านซ้ายเพื่ออ่านและตอบกลับ
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-[#5E7B70]">
          สามารถดูรายละเอียดคำถาม เพิ่มความคิดเห็น แก้ไข หรือลบคำตอบในแต่ละกระทู้ได้ทันที
        </p>
      </section>
    );
  }

  const todayIso = getTodayIsoDate();
  const questionTime = extractTimeFromId(question.idquest);

  function startEditAnswer(record: AnswerRecord) {
    setEditingIdans(record.idans);
    setEditAns(record.ans);
    setEditAnsname(record.ansname);
  }

  function cancelEditAnswer() {
    setEditingIdans(null);
    setEditAns('');
    setEditAnsname('');
  }

  async function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    if (!question) return;

    const missingFields: string[] = [];
    if (!ans.trim()) {
      missingFields.push('แสดงความคิดเห็น/ตอบ');
    }
    if (!ansname.trim()) {
      missingFields.push('ผู้ตอบกระทู้');
    }

    if (missingFields.length > 0) {
      await showValidationWarning(missingFields);
      return;
    }

    setSubmittingNew(true);
    try {
      const ok = await onAddAnswer({
        idans: generateAutoId(),
        idquest: question.idquest,
        ans: ans.trim(),
        notedate: getTodayIsoDate(),
        ansname: ansname.trim(),
      });
      if (ok) {
        setAns('');
        setAnsname('');
      }
    } finally {
      setSubmittingNew(false);
    }
  }

  async function handleEditSubmit(e: FormEvent, original: AnswerRecord) {
    e.preventDefault();

    const missingFields: string[] = [];
    if (!editAns.trim()) {
      missingFields.push('แสดงความคิดเห็น/ตอบ');
    }
    if (!editAnsname.trim()) {
      missingFields.push('ผู้ตอบกระทู้');
    }

    if (missingFields.length > 0) {
      await showValidationWarning(missingFields);
      return;
    }

    setSubmittingEdit(true);
    try {
      const ok = await onUpdateAnswer({
        idans: original.idans,
        idquest: original.idquest,
        ans: editAns.trim(),
        notedate: getTodayIsoDate(),
        ansname: editAnsname.trim(),
      });
      if (ok) {
        cancelEditAnswer();
      }
    } finally {
      setSubmittingEdit(false);
    }
  }

  return (
    <section
      aria-label="รายละเอียดกระทู้และคำตอบ"
      className="flex flex-col overflow-hidden rounded-2xl border border-[#D4E9DE] bg-white"
    >
      {/* Mobile Back Bar */}
      <div className="flex items-center justify-between border-b border-[#E5F2EB] bg-[#F7FCF9] px-4 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={onBackMobile}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-medium text-[#1F7A5C] hover:text-[#155942]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>กลับไปรายการกระทู้</span>
        </button>
      </div>

      {/* Question Section (tblquest) */}
      <article className="border-b border-[#E3F0E9] bg-gradient-to-b from-[#F6FCF9] to-white px-5 py-6 sm:px-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#547166] sm:text-[13px]">
            <span className="font-semibold text-[#1E4739]">
              ผู้ตั้งกระทู้: {question.fullname}
            </span>
            <span aria-hidden="true" className="text-[#A4C7B7]">
              ·
            </span>
            <span className="tabular-nums">
              วันที่: {formatThaiDate(question.notedate)}
              {questionTime ? ` (${questionTime})` : ''}
            </span>
            <span aria-hidden="true" className="text-[#A4C7B7]">
              ·
            </span>
            <span className="font-mono text-xs text-[#6B877C] tabular-nums">
              #{question.idquest}
            </span>
          </div>

          {/* Subtle Edit/Delete Question Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEditQuestion(question)}
              title="แก้ไขกระทู้"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4E9DE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#36574B] transition-colors hover:bg-[#ECF7F1] hover:text-[#142922] whitespace-nowrap shrink-0"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>แก้ไข</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteQuestion(question)}
              title="ลบกระทู้"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#F2D5DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#9F1239] transition-colors hover:bg-[#FFF1F4] whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ลบ</span>
            </button>
          </div>
        </div>

        <h2
          className={`mt-4 text-lg font-semibold leading-relaxed whitespace-pre-wrap sm:text-xl ${
            answers.some((a) => (a.ansname ?? '').trim().toLowerCase() === 'admin')
              ? 'text-[#142922]'
              : 'text-[#1D4ED8]'
          }`}
        >
          {question.question}
        </h2>
      </article>

      {/* Answers List Section (tblans) */}
      <div className="px-5 py-6 sm:px-7">
        <div className="flex items-center justify-between gap-2 pb-4">
          <h3 className="text-base font-bold text-[#142922]">
            ความคิดเห็นและคำตอบ{' '}
            <span className="font-semibold text-[#1F7A5C] tabular-nums">({answers.length})</span>
          </h3>
          <span className="text-xs text-[#617E73] tabular-nums">
            อ้างอิงกระทู้: {question.idquest}
          </span>
        </div>

        {answers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBE4D7] bg-[#F8FCFA] px-4 py-8 text-center">
            <p className="text-sm font-medium text-[#39574C]">ยังไม่มีความคิดเห็นหรือคำตอบ</p>
            <p className="mt-1 text-xs text-[#648277]">
              ร่วมแสดงความคิดเห็นหรือให้คำแนะนำสำหรับกระทู้นี้ได้ที่แบบฟอร์มด้านล่าง
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-[#E7F2EC] border-t border-b border-[#E7F2EC]">
            {answers.map((item, index) => {
              const isEditing = editingIdans === item.idans;
              const ansTime = extractTimeFromId(item.idans);

              return (
                <li key={item.idans} className="py-5">
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleEditSubmit(e, item)}
                      noValidate
                      className="space-y-4 rounded-xl bg-[#F4FBF7] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#1F7A5C]">
                          แก้ไขคำตอบลำดับที่ {index + 1}
                        </span>
                        <span className="text-xs text-[#5E7B70] tabular-nums">
                          วันที่อัตโนมัติ: {formatThaiDate(todayIso)}
                        </span>
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-ans-${item.idans}`}
                          className="block text-xs font-semibold text-[#234136]"
                        >
                          แสดงความคิดเห็น/ตอบ <span className="text-[#BE123C]">*</span>
                        </label>
                        <textarea
                          id={`edit-ans-${item.idans}`}
                          rows={3}
                          value={editAns}
                          onChange={(e) => setEditAns(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-[#C6E1D3] bg-white px-3 py-2 text-sm leading-relaxed text-[#142922] focus:border-[#1F7A5C] focus:outline-none focus:ring-2 focus:ring-[#1F7A5C]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-ansname-${item.idans}`}
                          className="block text-xs font-semibold text-[#234136]"
                        >
                          ผู้ตอบกระทู้ <span className="text-[#BE123C]">*</span>
                        </label>
                        <input
                          id={`edit-ansname-${item.idans}`}
                          type="text"
                          value={editAnsname}
                          onChange={(e) => setEditAnsname(e.target.value)}
                          className="mt-1 min-h-[42px] w-full rounded-lg border border-[#C6E1D3] bg-white px-3 py-2 text-sm text-[#142922] focus:border-[#1F7A5C] focus:outline-none focus:ring-2 focus:ring-[#1F7A5C]/20"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={cancelEditAnswer}
                          disabled={submittingEdit}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBE4D7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3C5A4F] hover:bg-[#F3FAF6] whitespace-nowrap shrink-0"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>ยกเลิก</span>
                        </button>
                        <button
                          type="submit"
                          disabled={submittingEdit}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1F7A5C] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#18634A] disabled:opacity-60 whitespace-nowrap shrink-0"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>บันทึกการแก้ไข</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#547166]">
                          <span className="font-semibold text-[#1E4739] tabular-nums">
                            คำตอบที่ {index + 1}
                          </span>
                          <span aria-hidden="true" className="text-[#A4C7B7]">
                            ·
                          </span>
                          <span className="font-medium text-[#2A493E]">
                            ผู้ตอบกระทู้: {item.ansname}
                          </span>
                          <span aria-hidden="true" className="text-[#A4C7B7]">
                            ·
                          </span>
                          <span className="tabular-nums">
                            {formatThaiDate(item.notedate)}
                            {ansTime ? ` (${ansTime})` : ''}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditAnswer(item)}
                            aria-label={`แก้ไขคำตอบที่ ${index + 1}`}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-[#3B5E52] transition-colors hover:bg-[#ECF7F1] hover:text-[#142922] whitespace-nowrap shrink-0"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>แก้ไข</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAnswer(item)}
                            aria-label={`ลบคำตอบที่ ${index + 1}`}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-[#9F1239] transition-colors hover:bg-[#FFF1F4] whitespace-nowrap shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>ลบ</span>
                          </button>
                        </div>
                      </div>

                      <p className="mt-2.5 text-[15px] leading-relaxed text-[#1B332B] whitespace-pre-wrap">
                        {item.ans}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {/* Add Answer Form (tblans) */}
        <form
          onSubmit={handleAddSubmit}
          noValidate
          className="mt-6 rounded-xl border border-[#D4E9DE] bg-[#F7FCF9] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2F0E8]">
            <h4 className="text-sm font-bold text-[#142922]">ตอบกระทู้ / แสดงความคิดเห็น</h4>
            <div className="flex items-center gap-1.5 text-xs text-[#4F6D62] tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[#1F7A5C]" aria-hidden="true" />
              <span>วันที่อัตโนมัติ: {formatThaiDate(todayIso)}</span>
            </div>
          </div>

          {/* Hidden automatic idans (yyMMddHHmmss) & linked idquest */}
          <input type="hidden" name="idans" value="" readOnly />
          <input type="hidden" name="idquest" value={question.idquest} readOnly />
          <input type="hidden" name="notedate" value={todayIso} readOnly />

          <div className="mt-4 space-y-4">
            {/* Field: ans */}
            <div>
              <label
                htmlFor="ans-textarea"
                className="block text-sm font-semibold text-[#234136]"
              >
                แสดงความคิดเห็น/ตอบ <span className="text-[#BE123C]">*</span>
              </label>
              <textarea
                id="ans-textarea"
                name="ans"
                rows={3}
                value={ans}
                onChange={(e) => setAns(e.target.value)}
                placeholder="พิมพ์คำตอบ คำแนะนำ หรือข้อชี้แจง..."
                className="mt-1.5 w-full rounded-lg border border-[#C6E1D3] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#142922] placeholder:text-[#829E93] transition-colors focus:border-[#1F7A5C] focus:outline-none focus:ring-2 focus:ring-[#1F7A5C]/20"
              />
            </div>

            {/* Field: ansname */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-8">
                <label
                  htmlFor="ans-name"
                  className="block text-sm font-semibold text-[#234136]"
                >
                  ผู้ตอบกระทู้ <span className="text-[#BE123C]">*</span>
                </label>
                <input
                  id="ans-name"
                  name="ansname"
                  type="text"
                  value={ansname}
                  onChange={(e) => setAnsname(e.target.value)}
                  placeholder="ระบุชื่อ-นามสกุล หรือตำแหน่งผู้ตอบ"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#C6E1D3] bg-white px-3.5 py-2.5 text-sm text-[#142922] placeholder:text-[#829E93] transition-colors focus:border-[#1F7A5C] focus:outline-none focus:ring-2 focus:ring-[#1F7A5C]/20"
                />
              </div>

              <div className="sm:col-span-4">
                <button
                  type="submit"
                  disabled={submittingNew}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1F7A5C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#18634A] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>บันทึกคำตอบ</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
