import { useState } from 'react';

interface WardBannerProps {
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  totalAnswers: number;
}

const BANNER_IMAGE_SRC = '/src/assets/images/pastel_hospital_banner_1797065195833.jpg';

export function WardBanner({
  totalQuestions,
  answeredCount,
  unansweredCount,
  totalAnswers,
}: WardBannerProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      aria-label="ข้อมูลหอผู้ป่วยศัลยกรรมกระดูก"
      className="relative overflow-hidden rounded-2xl border border-[#D4E9DE] bg-gradient-to-r from-[#E6F6ED] via-[#EFF9F4] to-[#DCF1E6]"
    >
      {/* Background editorial architectural hospital illustration */}
      {!imageFailed && (
        <div className="pointer-events-none absolute inset-0">
          <img
            src={BANNER_IMAGE_SRC}
            alt="ภาพบรรยากาศสวนพักผ่อนและอาคารหอผู้ป่วยสีเขียวพาสเทล"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-right opacity-90"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#E9F7EF] via-[#EEF9F3]/95 to-[#E9F7EF]/20 sm:via-[#EEF9F3]/88"
          />
        </div>
      )}

      {/* Fallback subtle botanical pattern when image fails */}
      {imageFailed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_35%,rgba(31,122,92,0.12),transparent_55%)]"
        />
      )}

      <div className="relative z-10 px-5 py-6 sm:px-8 sm:py-8">
        <p className="text-xs font-medium tracking-wide text-[#2A6F56] sm:text-sm">
          โรงพยาบาลพัทลุง · กลุ่มงานศัลยกรรมออร์โธปิดิกส์
        </p>
        <h1 className="mt-1.5 max-w-2xl text-2xl font-bold leading-snug tracking-tight text-[#142922] [text-wrap:balance] sm:text-3xl">
          Web Board หอผู้ป่วยศัลยกรรมกระดูก รพ.พัทลุง
        </h1>

        {/* Clean unboxed summary metrics with tabular numerals */}
        <dl className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#CBE4D7]/80 pt-4 text-xs text-[#436156] sm:text-sm">
          <div className="flex items-baseline gap-1.5">
            <dt>กระทู้ทั้งหมด</dt>
            <dd className="font-semibold text-[#142922] tabular-nums">{totalQuestions}</dd>
          </div>
          <span aria-hidden="true" className="text-[#9AC2B0]">
            ·
          </span>
          <div className="flex items-baseline gap-1.5">
            <dt>ตอบแล้ว</dt>
            <dd className="font-semibold text-[#15803D] tabular-nums">{answeredCount}</dd>
          </div>
          <span aria-hidden="true" className="text-[#9AC2B0]">
            ·
          </span>
          <div className="flex items-baseline gap-1.5">
            <dt>รอคำตอบ</dt>
            <dd className="font-semibold text-[#B45309] tabular-nums">{unansweredCount}</dd>
          </div>
          <span aria-hidden="true" className="text-[#9AC2B0]">
            ·
          </span>
          <div className="flex items-baseline gap-1.5">
            <dt>คำตอบทั้งหมด</dt>
            <dd className="font-semibold text-[#142922] tabular-nums">{totalAnswers}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
