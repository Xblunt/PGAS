const DMY_RE = /^(\d{2})\.(\d{2})\.(\d{4})$/;
const YMD_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Проверяет, что строка "dd.mm.yyyy" — реально существующая дата
 * (учитывает количество дней в месяце и високосные годы).
 * `minYear`/`maxYear` ограничивают разумный диапазон года.
 */
export const isValidCalendarDate = (
  input: unknown,
  opts: { minYear?: number; maxYear?: number; disallowFuture?: boolean } = {}
): boolean => {
  if (typeof input !== "string") return false;
  const m = input.trim().match(DMY_RE);
  if (!m) return false;

  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);

  const minYear = opts.minYear ?? 1900;
  const maxYear = opts.maxYear ?? new Date().getFullYear() + 10;

  if (year < minYear || year > maxYear) return false;
  if (month < 1 || month > 12) return false;

  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) return false;

  if (opts.disallowFuture) {
    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (date.getTime() > today.getTime()) return false;
  }

  return true;
};

/**
 * "dd.mm.yyyy" | "yyyy-mm-dd" -> "yyyy-mm-ddT00:00:00Z".
 * Если дата некорректна — возвращает "" (не отправляем мусор на сервер).
 */
export const toRFC3339BirthDate = (input: any): string => {
  if (typeof input !== "string") return "";
  const s = input.trim();
  if (!s) return "";

  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s;

  const dmy = s.match(DMY_RE);
  if (dmy) {
    const [, day, month, year] = dmy;
    if (!isValidCalendarDate(s)) return "";
    return `${year}-${month}-${day}T00:00:00Z`;
  }

  const ymd = s.match(YMD_RE);
  if (ymd) {
    const [, year, month, day] = ymd;
    const dotted = `${day}.${month}.${year}`;
    if (!isValidCalendarDate(dotted)) return "";
    return `${year}-${month}-${day}T00:00:00Z`;
  }

  return "";
};

/**
 * Любой ISO/RFC3339 или "yyyy-mm-dd" -> "dd.mm.yyyy" (по строке, без сдвига TZ).
 * Некорректный вход -> "".
 */
export const toDottedDate = (input: any): string => {
  if (typeof input !== "string") return "";
  const s = input.trim();
  if (!s) return "";

  const mIso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (mIso) {
    const [, y, mo, d] = mIso;
    return `${d}.${mo}.${y}`;
  }

  if (DMY_RE.test(s)) return s;

  return "";
};
