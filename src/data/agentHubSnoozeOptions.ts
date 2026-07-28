// MOCK DATA — snooze presets for the Agent Hub feed; replace with real reminder scheduling

import { formatClockTime, formatDDMMM, mockAddDays, mockNow } from "../utils/mockDates";

export type AgentHubSnoozeOptionId =
  | "later-today"
  | "this-evening"
  | "tomorrow"
  | "this-weekend"
  | "next-week"
  | "chosen-date";

export type AgentHubSnoozeOption = {
  id: AgentHubSnoozeOptionId;
  label: string;
  /** When the item returns to For you. */
  returnsAt: Date;
};

const WEEKDAY_NAMES_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Preset return times follow familiar mail-client defaults. */
const LATER_TODAY_OFFSET_HOURS = 3;
const EVENING_HOUR = 18;
const WORKDAY_START_HOUR = 8;
const WEEKEND_START_HOUR = 10;

const SUNDAY = 0;
const MONDAY = 1;
const FRIDAY = 5;
const SATURDAY = 6;
const DAYS_IN_WEEK = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function atWholeHour(date: Date, hour: number): Date {
  const at = new Date(date);
  at.setHours(hour, 0, 0, 0);
  return at;
}

/** Next occurrence of a weekday, always at least one day ahead of the reference. */
function nextWeekdayAtHour(reference: Date, weekday: number, hour: number): Date {
  const daysAhead = (weekday - reference.getDay() + DAYS_IN_WEEK) % DAYS_IN_WEEK || DAYS_IN_WEEK;
  return atWholeHour(mockAddDays(reference, daysAhead), hour);
}

/** Monday of the coming week, skipping a week on Sundays so it never duplicates Tomorrow. */
function nextWeekStart(reference: Date): Date {
  const monday = nextWeekdayAtHour(reference, MONDAY, WORKDAY_START_HOUR);
  return daysApart(monday, reference) > 1
    ? monday
    : atWholeHour(mockAddDays(monday, DAYS_IN_WEEK), WORKDAY_START_HOUR);
}

function startOfDay(date: Date): Date {
  return atWholeHour(date, 0);
}

function daysApart(returnsAt: Date, reference: Date): number {
  return Math.round(
    (startOfDay(returnsAt).getTime() - startOfDay(reference).getTime()) / MS_PER_DAY,
  );
}

/**
 * Return time shown beside a snooze option and in the snoozed caption:
 * a clock time today, weekday plus time within the week, otherwise a date.
 */
function formatReturnsAt(returnsAt: Date, reference: Date): string {
  const clockTime = formatClockTime(returnsAt.getHours(), returnsAt.getMinutes());
  const days = daysApart(returnsAt, reference);

  if (days === 0) return clockTime;
  if (days < DAYS_IN_WEEK) return `${WEEKDAY_NAMES_SHORT[returnsAt.getDay()]} ${clockTime}`;
  return `${formatDDMMM(returnsAt)}, ${clockTime}`;
}

export function formatAgentHubSnoozeOptionTime(
  option: AgentHubSnoozeOption,
  reference: Date = mockNow(),
): string {
  return formatReturnsAt(option.returnsAt, reference);
}

export function formatAgentHubSnoozedUntil(
  returnsAt: Date,
  reference: Date = mockNow(),
): string {
  return `Snoozed until ${formatReturnsAt(returnsAt, reference)}`;
}

/**
 * Presets are rebuilt each time a menu opens so the times stay relative to now.
 * Options already in the past are left out rather than shown as stale choices.
 */
export function buildAgentHubSnoozeOptions(
  reference: Date = mockNow(),
): AgentHubSnoozeOption[] {
  const options: AgentHubSnoozeOption[] = [];
  const currentHour = reference.getHours();
  const weekday = reference.getDay();

  if (currentHour + LATER_TODAY_OFFSET_HOURS < EVENING_HOUR) {
    options.push({
      id: "later-today",
      label: "Later today",
      returnsAt: atWholeHour(reference, currentHour + LATER_TODAY_OFFSET_HOURS),
    });
  }

  if (currentHour < EVENING_HOUR) {
    options.push({
      id: "this-evening",
      label: "This evening",
      returnsAt: atWholeHour(reference, EVENING_HOUR),
    });
  }

  options.push({
    id: "tomorrow",
    label: "Tomorrow",
    returnsAt: atWholeHour(mockAddDays(reference, 1), WORKDAY_START_HOUR),
  });

  // Only offered on weekdays — at the weekend it is not a deferral
  if (weekday >= MONDAY && weekday <= FRIDAY) {
    options.push({
      id: "this-weekend",
      label: "This weekend",
      returnsAt: nextWeekdayAtHour(reference, SATURDAY, WEEKEND_START_HOUR),
    });
  }

  options.push({
    id: "next-week",
    label: "Next week",
    returnsAt: nextWeekStart(reference),
  });

  return options;
}

/** Snooze option for a date picked from the calendar, returning at the start of the workday. */
export function buildChosenDateSnoozeOption(date: Date): AgentHubSnoozeOption {
  const returnsAt = atWholeHour(
    date,
    date.getDay() === SATURDAY || date.getDay() === SUNDAY
      ? WEEKEND_START_HOUR
      : WORKDAY_START_HOUR,
  );

  return { id: "chosen-date", label: formatDDMMM(returnsAt), returnsAt };
}
