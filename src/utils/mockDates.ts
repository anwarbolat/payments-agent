// MOCK DATA — relative dates for prototype content (current month ±2)

export const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTH_NAMES_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** PROTOTYPE: anchor all mock dates to the real current date */
export function mockNow(): Date {
  return new Date();
}

/** First day of a month relative to the current month (-2 … +2 for demo data) */
export function mockMonthOffset(months: number): Date {
  const now = mockNow();
  return new Date(now.getFullYear(), now.getMonth() + months, 1);
}

/** A specific day within a month relative to the current month */
export function mockDayInMonth(months: number, day: number): Date {
  const base = mockMonthOffset(months);
  return new Date(base.getFullYear(), base.getMonth(), day);
}

export function mockDaysAgo(days: number): Date {
  const date = mockNow();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function mockAddDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** DD MMM YYYY — e.g. 06 Jul 2026 */
export function formatDDMMMYYYY(date: Date): string {
  const day = date.getDate().toString().padStart(2, "0");
  return `${day} ${MONTH_NAMES_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/** Parse DD MMM YYYY — e.g. 06 Jul 2026 → Date at local midnight. */
export function parseDDMMMYYYY(label: string): Date | null {
  const match = label.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (!match) return null;
  const monthIndex = MONTH_NAMES_SHORT.findIndex(
    (name) => name.toLowerCase() === match[2].toLowerCase(),
  );
  if (monthIndex < 0) return null;
  return new Date(Number(match[3]), monthIndex, Number(match[1]));
}

/** DD MMM YY — e.g. 06 Jul 26 */
export function formatDDMMMYY(date: Date): string {
  const day = date.getDate().toString().padStart(2, "0");
  const year = date.getFullYear().toString().slice(-2);
  return `${day} ${MONTH_NAMES_SHORT[date.getMonth()]} ${year}`;
}

/** DD MMM — e.g. 06 Jul */
export function formatDDMMM(date: Date): string {
  const day = date.getDate().toString().padStart(2, "0");
  return `${day} ${MONTH_NAMES_SHORT[date.getMonth()]}`;
}

/** D Month YYYY — e.g. 23 July 2026 */
export function formatDDMonthYYYY(date: Date): string {
  return `${date.getDate()} ${MONTH_NAMES_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

/** DD/MM/YYYY — e.g. 02/07/2026 */
export function formatDDMMYYYY(date: Date): string {
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

/** DD MMM YYYY, HH:MM — e.g. 05 Jul 2026, 16:29 */
export function formatDateTime(date: Date, hours: number, minutes: number): string {
  const time = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
  return `${formatDDMMMYYYY(date)}, ${time}`;
}

/** July 2026 */
export function formatMonthYearLong(monthOffset: number): string {
  const date = mockMonthOffset(monthOffset);
  return `${MONTH_NAMES_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

/** July */
export function formatMonthNameLong(monthOffset: number): string {
  const date = mockMonthOffset(monthOffset);
  return MONTH_NAMES_LONG[date.getMonth()];
}

/** Jul 2026 */
export function formatMonthYearShort(monthOffset: number): string {
  const date = mockMonthOffset(monthOffset);
  return `${MONTH_NAMES_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/** May to Jul 2026 (short month names) */
export function formatMonthRangeShort(startMonthOffset: number, endMonthOffset: number): string {
  const start = mockMonthOffset(startMonthOffset);
  const end = mockMonthOffset(endMonthOffset);
  const startLabel = MONTH_NAMES_SHORT[start.getMonth()];
  const endLabel = `${MONTH_NAMES_SHORT[end.getMonth()]} ${end.getFullYear()}`;

  if (start.getFullYear() === end.getFullYear()) {
    return `${startLabel} to ${endLabel}`;
  }

  return `${startLabel} ${start.getFullYear()} to ${endLabel}`;
}

/** April to June 2026 (long month names) */
export function formatMonthRangeLong(startMonthOffset: number, endMonthOffset: number): string {
  const start = mockMonthOffset(startMonthOffset);
  const end = mockMonthOffset(endMonthOffset);
  const startLabel = MONTH_NAMES_LONG[start.getMonth()];
  const endLabel = `${MONTH_NAMES_LONG[end.getMonth()]} ${end.getFullYear()}`;

  if (start.getFullYear() === end.getFullYear()) {
    return `${startLabel} to ${endLabel}`;
  }

  return `${startLabel} ${start.getFullYear()} to ${endLabel}`;
}

/** 4:49 pm — clock time only (e.g. Business feed Today rows) */
export function formatClockTime(hours: number, minutes: number): string {
  const period = hours >= 12 ? "pm" : "am";
  const hour12 = hours % 12 || 12;
  const minuteLabel = minutes.toString().padStart(2, "0");
  return `${hour12}:${minuteLabel} ${period}`;
}

/** Stable mock clock time for activity rows (business hours) when API data has date only. */
export function activityTimeFromId(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (Math.imul(31, hash) + id.charCodeAt(i)) | 0;
  }
  const hours = 8 + (Math.abs(hash) % 9);
  const minutes = Math.abs(hash >> 3) % 60;
  return formatClockTime(hours, minutes);
}

/** Clock time N minutes before a reference instant (default: now). */
export function formatClockTimeMinutesBefore(
  minutesBefore: number,
  reference: Date = new Date(),
): string {
  const at = new Date(reference.getTime() - minutesBefore * 60_000);
  return formatClockTime(at.getHours(), at.getMinutes());
}

/**
 * Minutes since midnight from a `formatClockTime` label (e.g. `4:53 pm`).
 * Returns null when the stamp isn’t a clock time (dates, relative labels, etc.).
 */
export function parseClockTimeToMinutes(timestamp: string): number | null {
  const match = timestamp.trim().match(/^(\d{1,2}):(\d{2})\s*(a\.?m|p\.?m)\.?$/i);
  if (!match) {
    return null;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toLowerCase().replace(".", "");

  if (period === "pm" && hours !== 12) {
    hours += 12;
  }
  if (period === "am" && hours === 12) {
    hours = 0;
  }

  return hours * 60 + minutes;
}

export type ActivitySortable = {
  id: string;
  timestamp: string;
  time?: string;
};

/** Sort key matching activity UI: DD MMM YYYY date + clock (explicit or derived from id). */
export function activitySortTimestampMs(item: ActivitySortable): number {
  const date = parseDDMMMYYYY(item.timestamp);
  const dayStart = date ? date.getTime() : 0;
  const clock = item.time ?? activityTimeFromId(item.id);
  const minutes = parseClockTimeToMinutes(clock) ?? 0;
  return dayStart + minutes * 60_000;
}

export function sortActivityNewestFirst<T extends ActivitySortable>(items: readonly T[]): T[] {
  return [...items].sort((left, right) => activitySortTimestampMs(right) - activitySortTimestampMs(left));
}

/** Today, 4:49 pm */
export function formatTodayTime(hours: number, minutes: number): string {
  return `Today, ${formatClockTime(hours, minutes)}`;
}

/** DD/MM/YYYY for a day within a relative month */
export function mockSlashedDate(monthOffset: number, day: number): string {
  return formatDDMMYYYY(mockDayInMonth(monthOffset, day));
}

/** DD MMM YYYY for a day within a relative month */
export function mockLabelDate(monthOffset: number, day: number): string {
  return formatDDMMMYYYY(mockDayInMonth(monthOffset, day));
}

/** DD MMM for a day within a relative month */
export function mockLabelDateShort(monthOffset: number, day: number): string {
  return formatDDMMM(mockDayInMonth(monthOffset, day));
}

export function mockDaysOverdue(invoiceMonthOffset: number, invoiceDay: number, paymentTermsDays = 14): number {
  const dueDate = mockAddDays(mockDayInMonth(invoiceMonthOffset, invoiceDay), paymentTermsDays);
  const today = mockNow();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/** Whole days from today until a date (negative = overdue) */
export function mockDaysUntil(date: Date): number {
  const today = mockNow();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/** 17 days left · due today · 2 days overdue */
export function formatDaysLeft(daysUntil: number): string {
  if (daysUntil === 0) return "due today";
  if (daysUntil === 1) return "1 day left";
  if (daysUntil > 1) return `${daysUntil} days left`;
  if (daysUntil === -1) return "1 day overdue";
  return `${Math.abs(daysUntil)} days overdue`;
}

/** Commonly used month offsets for mock data */
export const MOCK_MONTH = {
  twoMonthsAgo: -2,
  lastMonth: -1,
  current: 0,
  nextMonth: 1,
  twoMonthsAhead: 2,
} as const;

/**
 * Current UK VAT quarter — matches the VAT Returns page (stagger 1).
 * Frozen to Q2 2026 so For You, Copilot, and `/vat` stay aligned.
 */
export const MOCK_VAT_PERIOD_LABEL = "1 Apr to 30 Jun 2026";
/** Same period with long month names — used in chat, canvas titles, and headers */
export const MOCK_VAT_PERIOD_LABEL_LONG = "1 April to 30 June 2026";
/** Compact card label on the VAT Returns page (year lives in the deadline line) */
export const MOCK_VAT_PERIOD_SUMMARY = "1 Apr - 30 Jun";
/** Previous completed quarter — used in activity history so it doesn't clash with the current return */
export const MOCK_VAT_PREVIOUS_PERIOD_LABEL = "1 Jan to 31 Mar 2026";

/**
 * UK VAT due date: 1 month + 7 days after the period ends (30 Jun → 7 Aug).
 */
export const MOCK_VAT_DUE_DATE = new Date(2026, 7, 7);
export const MOCK_VAT_DUE_DATE_SHORT = "7 Aug";
export const MOCK_VAT_DUE_DATE_LONG = "7 Aug 2026";
export const MOCK_VAT_HEADER_SUBTITLE = "Q2 · 1 April – 30 June 2026 · due 7 August";

export const MOCK_VAT_PERIOD_TITLE = `Upcoming VAT return (${MOCK_VAT_PERIOD_LABEL})`;
