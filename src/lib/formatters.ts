/**
 * Generates an automatic timestamp ID in the exact format "yyMMddHHmmss"
 * using Thailand time (Asia/Bangkok, UTC+7) for consistency across devices.
 */
export function generateAutoId(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00';

  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}${get('month')}${get('day')}${hour}${get('minute')}${get('second')}`;
}

/**
 * Returns today's date in ISO format "YYYY-MM-DD" (Asia/Bangkok),
 * compatible with PostgreSQL DATE, TIMESTAMP, TIMESTAMPTZ, and TEXT columns.
 */
export function getTodayIsoDate(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * Formats a date string (YYYY-MM-DD or ISO timestamp) into readable Thai Buddhist Era format,
 * e.g. "12 ธ.ค. 2569". Falls back cleanly if the stored string is already custom text.
 */
export function formatThaiDate(value?: string | null): string {
  if (!value) return '-';
  const trimmed = value.trim();

  // Parse YYYY-MM-DD safely without UTC shift
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoDateMatch) {
    const year = Number(isoDateMatch[1]);
    const month = Number(isoDateMatch[2]) - 1;
    const day = Number(isoDateMatch[3]);
    const localDate = new Date(year, month, day);
    if (!Number.isNaN(localDate.getTime())) {
      return new Intl.DateTimeFormat('th-TH', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(localDate);
    }
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  }

  return trimmed;
}

/**
 * Extracts readable HH:mm time from an auto-generated "yyMMddHHmmss" ID if valid.
 */
export function extractTimeFromId(id?: string | null): string | null {
  if (!id || !/^\d{12}$/.test(id.trim())) return null;
  const hh = id.slice(6, 8);
  const mm = id.slice(8, 10);
  if (Number(hh) > 23 || Number(mm) > 59) return null;
  return `${hh}:${mm} น.`;
}
