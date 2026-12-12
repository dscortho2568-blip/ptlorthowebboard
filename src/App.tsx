import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AnswerRecord, QuestionRecord, ThreadFilter } from './types/board';
import { formatSupabaseError, supabase } from './lib/supabase';
import {
  showDeleteConfirm,
  showErrorAlert,
  showSavingAlert,
  showSuccessAlert,
} from './lib/alerts';
import { TopBar } from './components/TopBar';
import { WardBanner } from './components/WardBanner';
import { ThreadList } from './components/ThreadList';
import { ThreadDetail } from './components/ThreadDetail';
import { QuestionModal } from './components/QuestionModal';

export default function App() {
  const [questions, setQuestions] = useState<QuestionRecord[]>([]);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<ThreadFilter>('all');

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionRecord | null>(null);

  const fetchBoardData = useCallback(async (keyword?: string) => {
    setLoading(true);
    setErrorMessage(null);

    try {
      let questQuery = supabase
        .from('tblquest')
        .select('idquest, question, notedate, fullname')
        .order('idquest', { ascending: false });

      const cleanKeyword = keyword?.trim();
      if (cleanKeyword) {
        const escaped = cleanKeyword.replace(/[,%()]/g, '');
        if (escaped) {
          questQuery = questQuery.or(
            `question.ilike.%${escaped}%,fullname.ilike.%${escaped}%,idquest.ilike.%${escaped}%`
          );
        }
      }

      const [questRes, ansRes] = await Promise.all([
        questQuery,
        supabase
          .from('tblans')
          .select('idans, idquest, ans, notedate, ansname')
          .order('idans', { ascending: true }),
      ]);

      if (questRes.error) {
        throw questRes.error;
      }
      if (ansRes.error) {
        throw ansRes.error;
      }

      const fetchedQuestions = (questRes.data ?? []) as QuestionRecord[];
      const fetchedAnswers = (ansRes.data ?? []) as AnswerRecord[];

      setQuestions(fetchedQuestions);
      setAnswers(fetchedAnswers);

      const answeredIdSet = new Set(fetchedAnswers.map((a) => a.idquest));
      const sortedForSelection = [...fetchedQuestions].sort((a, b) => {
        const aUnanswered = !answeredIdSet.has(a.idquest) ? 0 : 1;
        const bUnanswered = !answeredIdSet.has(b.idquest) ? 0 : 1;
        if (aUnanswered !== bUnanswered) return aUnanswered - bUnanswered;
        return b.idquest.localeCompare(a.idquest);
      });

      setSelectedId((prev) => {
        if (prev && fetchedQuestions.some((q) => q.idquest === prev)) {
          return prev;
        }
        return sortedForSelection[0]?.idquest ?? null;
      });
    } catch (err) {
      const parsed = formatSupabaseError(err);
      setErrorMessage(parsed.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBoardData();
  }, [fetchBoardData]);

  // Group answers by idquest
  const answersByQuestion = useMemo(() => {
    const grouped: Record<string, AnswerRecord[]> = {};
    for (const ans of answers) {
      if (!grouped[ans.idquest]) {
        grouped[ans.idquest] = [];
      }
      grouped[ans.idquest].push(ans);
    }
    return grouped;
  }, [answers]);

  const answerCountMap = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [idquest, list] of Object.entries(answersByQuestion)) {
      counts[idquest] = list.length;
    }
    return counts;
  }, [answersByQuestion]);

  const adminAnsweredMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const [idquest, list] of Object.entries(answersByQuestion)) {
      map[idquest] = list.some(
        (a) => (a.ansname ?? '').trim().toLowerCase() === 'admin'
      );
    }
    return map;
  }, [answersByQuestion]);

  // Live filtered list with unanswered threads prioritized at the top
  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return questions
      .filter((item) => {
        const count = answerCountMap[item.idquest] ?? 0;
        if (filter === 'answered' && count === 0) return false;
        if (filter === 'unanswered' && count > 0) return false;

        if (!q) return true;
        return (
          item.question.toLowerCase().includes(q) ||
          item.fullname.toLowerCase().includes(q) ||
          (item.notedate ?? '').toLowerCase().includes(q) ||
          item.idquest.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aUnanswered = (answerCountMap[a.idquest] ?? 0) === 0 ? 0 : 1;
        const bUnanswered = (answerCountMap[b.idquest] ?? 0) === 0 ? 0 : 1;
        if (aUnanswered !== bUnanswered) {
          return aUnanswered - bUnanswered;
        }
        return b.idquest.localeCompare(a.idquest);
      });
  }, [questions, answerCountMap, filter, searchQuery]);

  // Summary metrics
  const metrics = useMemo(() => {
    let answeredCount = 0;
    for (const q of questions) {
      if ((answerCountMap[q.idquest] ?? 0) > 0) {
        answeredCount += 1;
      }
    }
    return {
      totalQuestions: questions.length,
      answeredCount,
      unansweredCount: questions.length - answeredCount,
      totalAnswers: answers.length,
    };
  }, [questions, answers.length, answerCountMap]);

  const activeQuestion = useMemo(
    () => questions.find((q) => q.idquest === selectedId) ?? null,
    [questions, selectedId]
  );

  const activeAnswers = useMemo(
    () => (activeQuestion ? answersByQuestion[activeQuestion.idquest] ?? [] : []),
    [activeQuestion, answersByQuestion]
  );

  function handleSelectThread(idquest: string) {
    setSelectedId(idquest);
    setMobileView('detail');
  }

  function handleOpenNewQuestion() {
    setEditingQuestion(null);
    setIsQuestionModalOpen(true);
  }

  function handleOpenEditQuestion(record: QuestionRecord) {
    setEditingQuestion(record);
    setIsQuestionModalOpen(true);
  }

  async function handleSaveQuestion(payload: QuestionRecord, isEdit: boolean): Promise<boolean> {
    showSavingAlert(
      isEdit ? 'กำลังบันทึกการแก้ไขกระทู้...' : 'กำลังบันทึกกระทู้ใหม่...',
      'ระบบกำลังบันทึกข้อมูลลงตาราง tblquest กรุณารอสักครู่'
    );

    try {
      if (isEdit) {
        const { data, error } = await supabase
          .from('tblquest')
          .update({
            question: payload.question,
            fullname: payload.fullname,
            notedate: payload.notedate,
          })
          .eq('idquest', payload.idquest)
          .select('idquest, question, notedate, fullname');

        if (error) throw error;

        const updated = (data?.[0] as QuestionRecord | undefined) ?? payload;
        setQuestions((prev) =>
          prev.map((q) => (q.idquest === updated.idquest ? updated : q))
        );
        await showSuccessAlert('แก้ไขกระทู้สำเร็จ', 'อัปเดตข้อมูลกระทู้เรียบร้อยแล้ว');
        return true;
      } else {
        const { data, error } = await supabase
          .from('tblquest')
          .insert([payload])
          .select('idquest, question, notedate, fullname');

        if (error) throw error;

        const inserted = (data?.[0] as QuestionRecord | undefined) ?? payload;
        setQuestions((prev) => [inserted, ...prev]);
        setSelectedId(inserted.idquest);
        setMobileView('detail');
        await showSuccessAlert('บันทึกกระทู้สำเร็จ', 'เพิ่มกระทู้ใหม่ลงในระบบเรียบร้อยแล้ว');
        return true;
      }
    } catch (err) {
      const parsed = formatSupabaseError(err);
      await showErrorAlert(
        isEdit ? 'แก้ไขกระทู้ไม่สำเร็จ' : 'บันทึกกระทู้ไม่สำเร็จ',
        parsed.message
      );
      return false;
    }
  }

  async function handleDeleteQuestion(record: QuestionRecord) {
    const confirmed = await showDeleteConfirm(
      'ยืนยันการลบกระทู้?',
      `ต้องการลบกระทู้ของ "${record.fullname}" และคำตอบทั้งหมดที่เกี่ยวข้องใช่หรือไม่?`
    );
    if (!confirmed) return;

    showSavingAlert('กำลังลบกระทู้...', 'ระบบกำลังลบข้อมูลจากฐานข้อมูล กรุณารอสักครู่');

    try {
      // Remove linked answers first to guarantee clean deletion even without ON DELETE CASCADE
      const { error: ansErr } = await supabase
        .from('tblans')
        .delete()
        .eq('idquest', record.idquest);
      if (ansErr) throw ansErr;

      const { error: questErr } = await supabase
        .from('tblquest')
        .delete()
        .eq('idquest', record.idquest);
      if (questErr) throw questErr;

      setAnswers((prev) => prev.filter((a) => a.idquest !== record.idquest));
      setQuestions((prev) => {
        const next = prev.filter((q) => q.idquest !== record.idquest);
        setSelectedId(next[0]?.idquest ?? null);
        return next;
      });
      setMobileView('list');

      await showSuccessAlert('ลบกระทู้สำเร็จ', 'ลบกระทู้และคำตอบที่เกี่ยวข้องเรียบร้อยแล้ว');
    } catch (err) {
      const parsed = formatSupabaseError(err);
      await showErrorAlert('ลบกระทู้ไม่สำเร็จ', parsed.message);
    }
  }

  async function handleAddAnswer(payload: AnswerRecord): Promise<boolean> {
    showSavingAlert(
      'กำลังบันทึกคำตอบ...',
      'ระบบกำลังบันทึกข้อมูลลงตาราง tblans กรุณารอสักครู่'
    );

    try {
      const { data, error } = await supabase
        .from('tblans')
        .insert([payload])
        .select('idans, idquest, ans, notedate, ansname');

      if (error) throw error;

      const inserted = (data?.[0] as AnswerRecord | undefined) ?? payload;
      setAnswers((prev) => [...prev, inserted]);
      await showSuccessAlert('บันทึกคำตอบสำเร็จ', 'เพิ่มความคิดเห็น/คำตอบเรียบร้อยแล้ว');
      return true;
    } catch (err) {
      const parsed = formatSupabaseError(err);
      await showErrorAlert('บันทึกคำตอบไม่สำเร็จ', parsed.message);
      return false;
    }
  }

  async function handleUpdateAnswer(payload: AnswerRecord): Promise<boolean> {
    showSavingAlert(
      'กำลังบันทึกการแก้ไขคำตอบ...',
      'ระบบกำลังอัปเดตข้อมูลในตาราง tblans กรุณารอสักครู่'
    );

    try {
      const { data, error } = await supabase
        .from('tblans')
        .update({
          ans: payload.ans,
          ansname: payload.ansname,
          notedate: payload.notedate,
        })
        .eq('idans', payload.idans)
        .select('idans, idquest, ans, notedate, ansname');

      if (error) throw error;

      const updated = (data?.[0] as AnswerRecord | undefined) ?? payload;
      setAnswers((prev) =>
        prev.map((a) => (a.idans === updated.idans ? updated : a))
      );
      await showSuccessAlert('แก้ไขคำตอบสำเร็จ', 'อัปเดตความคิดเห็น/คำตอบเรียบร้อยแล้ว');
      return true;
    } catch (err) {
      const parsed = formatSupabaseError(err);
      await showErrorAlert('แก้ไขคำตอบไม่สำเร็จ', parsed.message);
      return false;
    }
  }

  async function handleDeleteAnswer(answer: AnswerRecord) {
    const confirmed = await showDeleteConfirm(
      'ยืนยันการลบคำตอบ?',
      `ต้องการลบความคิดเห็นของ "${answer.ansname}" ใช่หรือไม่?`
    );
    if (!confirmed) return;

    showSavingAlert('กำลังลบคำตอบ...', 'ระบบกำลังลบข้อมูลจากตาราง tblans กรุณารอสักครู่');

    try {
      const { error } = await supabase
        .from('tblans')
        .delete()
        .eq('idans', answer.idans);

      if (error) throw error;

      setAnswers((prev) => prev.filter((a) => a.idans !== answer.idans));
      await showSuccessAlert('ลบคำตอบสำเร็จ', 'ลบความคิดเห็น/คำตอบออกจากระบบเรียบร้อยแล้ว');
    } catch (err) {
      const parsed = formatSupabaseError(err);
      await showErrorAlert('ลบคำตอบไม่สำเร็จ', parsed.message);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        onOpenNewQuestion={handleOpenNewQuestion}
        onResetToList={() => {
          setMobileView('list');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <WardBanner
          totalQuestions={metrics.totalQuestions}
          answeredCount={metrics.answeredCount}
          unansweredCount={metrics.unansweredCount}
          totalAnswers={metrics.totalAnswers}
        />

        {/* Responsive Master-Detail Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Thread List (tblquest) */}
          <div
            className={`lg:col-span-5 ${
              mobileView === 'detail' ? 'hidden lg:block' : 'block'
            }`}
          >
            <ThreadList
              questions={filteredQuestions}
              answerCountMap={answerCountMap}
              adminAnsweredMap={adminAnsweredMap}
              selectedId={selectedId}
              searchQuery={searchQuery}
              filter={filter}
              loading={loading}
              errorMessage={errorMessage}
              onSearchChange={setSearchQuery}
              onSearchSubmit={() => void fetchBoardData(searchQuery)}
              onFilterChange={setFilter}
              onSelectThread={handleSelectThread}
              onRefresh={() => void fetchBoardData()}
              onOpenNewQuestion={handleOpenNewQuestion}
            />
          </div>

          {/* Right Column: Active Thread & Answers (tblans) */}
          <div
            className={`lg:col-span-7 ${
              mobileView === 'list' ? 'hidden lg:block' : 'block'
            }`}
          >
            <ThreadDetail
              question={activeQuestion}
              answers={activeAnswers}
              onBackMobile={() => setMobileView('list')}
              onEditQuestion={handleOpenEditQuestion}
              onDeleteQuestion={(q) => void handleDeleteQuestion(q)}
              onAddAnswer={handleAddAnswer}
              onUpdateAnswer={handleUpdateAnswer}
              onDeleteAnswer={handleDeleteAnswer}
            />
          </div>
        </div>
      </main>

      <footer className="mt-8 border-t border-[#D6EAE0] bg-[#EEF8F2]/70">
        <div className="mx-auto flex max-w-[1280px] items-center justify-center px-4 py-5 text-xs text-[#4F6E63] sm:px-6">
          <p>หอผู้ป่วยศัลยกรรมกระดูก โรงพยาบาลพัทลุง · ระบบกระดานถาม-ตอบและข้อเสนอแนะ</p>
        </div>
      </footer>

      <QuestionModal
        isOpen={isQuestionModalOpen}
        editingQuestion={editingQuestion}
        onClose={() => {
          setIsQuestionModalOpen(false);
          setEditingQuestion(null);
        }}
        onSave={handleSaveQuestion}
      />
    </div>
  );
}
