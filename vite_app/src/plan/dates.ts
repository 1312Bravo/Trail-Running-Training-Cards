// Shared English labels and date-only operations for planning controls.
export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const weekdayDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const monthName = new Intl.DateTimeFormat("en-GB", { month: "long" });

// Calendar dates stay in local time; UTC conversion can shift a day on some devices.
export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function parseDay(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
}

export function validDay(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(parseDay(value)) === value;
}

export function addDays(day: string, count: number): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + count);
  return dateKey(date);
}

export const formatDate = (day: string) => shortDate.format(parseDay(day));
export const formatDateRange = (start: string, end: string) => shortDate.formatRange(parseDay(start), parseDay(end));
export const formatFullDate = (day: string) => longDate.format(parseDay(day));
export const formatWeekdayDate = (day: string) => weekdayDate.format(parseDay(day));
export const formatMonth = (date: Date) => monthName.format(date);

export function formatDuration(start: string, end: string) {
  if (!validDay(start) || !validDay(end) || end < start) return "";
  // Dates include both the first and last day. Rounding absorbs daylight-saving offsets.
  const totalDays = Math.round((parseDay(end).getTime() - parseDay(start).getTime()) / 86400000) + 1;
  return formatDayCount(totalDays);
}

export function formatDayCount(totalDays: number) {
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  return [weeks ? `${weeks} ${weeks === 1 ? "week" : "weeks"}` : "", days ? `${days} ${days === 1 ? "day" : "days"}` : ""].filter(Boolean).join(", ");
}


// Include both endpoints and absorb daylight-saving offsets before rounding units.
export function durationInUnits(start: string, end: string, unit: "weeks" | "days"): number | null {
  if (!validDay(start) || !validDay(end) || end < start) return null;
  const days = Math.round((parseDay(end).getTime() - parseDay(start).getTime()) / 86400000) + 1;
  return unit === "weeks" ? Math.ceil(days / 7) : days;
}
