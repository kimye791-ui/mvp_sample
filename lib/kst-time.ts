// 한국 시간(KST, UTC+9) 계산 모음. 한국은 서머타임이 없어서 항상 9시간을 더하면 된다 (D6).

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const CHECK_OPENS_BEFORE_MS = 30 * 60 * 1000; // 모임 시작 30분 전부터 체크 가능 (D6)
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const pad = (n: number) => String(n).padStart(2, "0");

// Date를 한국 시간 기준의 연·월·일·시·분으로 나눈다.
function kstParts(date: Date) {
  const k = new Date(date.getTime() + KST_OFFSET_MS);
  return {
    year: k.getUTCFullYear(),
    month: k.getUTCMonth() + 1,
    day: k.getUTCDate(),
    hour: k.getUTCHours(),
    minute: k.getUTCMinutes(),
    weekday: WEEKDAYS[k.getUTCDay()],
  };
}

// "2026-12-09" + "20:30"(한국 시간) → Date. 형식이 틀리거나 없는 날짜(2/30 등)면 null.
export function parseKstDateTime(date: string, time: string): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;

  const [year, month, day, hour, minute] = [d[1], d[2], d[3], t[1], t[2]].map(Number);
  if (hour > 23 || minute > 59) return null;

  const result = new Date(Date.UTC(year, month - 1, day, hour, minute) - KST_OFFSET_MS);
  const back = kstParts(result);
  if (back.year !== year || back.month !== month || back.day !== day) return null;
  return result;
}

// 체크 가능 시간: 시작 30분 전 ~ 모임 날(한국 시간) 23:59:59 (D6)
export function checkWindow(startsAt: Date) {
  const { year, month, day } = kstParts(startsAt);
  const opensAt = new Date(startsAt.getTime() - CHECK_OPENS_BEFORE_MS);
  const closesAt = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999) - KST_OFFSET_MS);
  return { opensAt, closesAt };
}

// "12/9(수) 20:30"
export function formatMeetingDate(startsAt: Date) {
  const p = kstParts(startsAt);
  return `${p.month}/${p.day}(${p.weekday}) ${pad(p.hour)}:${pad(p.minute)}`;
}

// "체크 가능 20:00 ~ 23:59" (시작 30분 전이 전날이면 날짜도 붙인다)
export function formatCheckWindow(startsAt: Date) {
  const { opensAt, closesAt } = checkWindow(startsAt);
  const o = kstParts(opensAt);
  const c = kstParts(closesAt);
  const opens = o.day !== c.day ? `${o.month}/${o.day} ${pad(o.hour)}:${pad(o.minute)}` : `${pad(o.hour)}:${pad(o.minute)}`;
  return `체크 가능 ${opens} ~ ${pad(c.hour)}:${pad(c.minute)}`;
}

// "12/9" (체크 완료 문구용)
export function formatMonthDay(startsAt: Date) {
  const p = kstParts(startsAt);
  return `${p.month}/${p.day}`;
}
