// Small date helpers. All "day" values are local YYYY-MM-DD strings.

const pad = (n: number) => String(n).padStart(2, "0");

export function toDay(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day: string, n: number) {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return toDay(d);
}

export function eachDay(from: string, to: string) {
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  return days;
}

export function atTime(day: string, hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const d = parseDay(day);
  d.setHours(h, m, 0, 0);
  return d;
}

export function minutesOfDay(iso: string) {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

export function hhmmToMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export function formatDuration(ms: number) {
  const mins = Math.max(0, Math.floor(ms / 60000));
  return `${Math.floor(mins / 60)}h ${pad(mins % 60)}m`;
}

export function formatDay(day: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" }) {
  return parseDay(day).toLocaleDateString("en-IN", opts);
}

export function formatLongDate(d: Date) {
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function monthDays(year: number, month: number) {
  const last = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: last }, (_, i) => toDay(new Date(year, month, i + 1)));
}

export function greeting(d: Date) {
  const h = d.getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
