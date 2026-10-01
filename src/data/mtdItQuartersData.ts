// MOCK DATA — MTD for Income Tax quarterly periods, anchored to the prototype "today".

import { mockNow } from "../utils/mockDates";

const MONTH_NAMES_SHORT = [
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

/** MTD IT tax years run 6 April to 5 April. */
const TAX_YEAR_START_MONTH = 3; // April
const TAX_YEAR_START_DAY = 6;

export type MtdItQuarter = {
  id: string;
  /** "Q2" */
  shortLabel: string;
  /** "Quarter 2" — the emphasised half of the selector label. */
  quarterLabel: string;
  /** "6 Jul - 5 Oct" — the dates half of the selector label. */
  rangeLabel: string;
  /** "Quarter 2: 6 Jul - 5 Oct" — the selector label as plain text. */
  label: string;
  /** "6 Jul – 5 Oct 2026" */
  periodLabel: string;
  /** "2026/27" */
  taxYearLabel: string;
  /** Quarterly update deadline — one month and seven days after the period ends. */
  dueLabel: string;
  /** Inclusive period bounds as timestamps, for filtering transaction dates. */
  startValue: number;
  endValue: number;
};

function shortDate(date: Date) {
  return `${date.getDate()} ${MONTH_NAMES_SHORT[date.getMonth()]}`;
}

function shortDateWithYear(date: Date) {
  return `${shortDate(date)} ${date.getFullYear()}`;
}

/** Calendar year the current MTD IT tax year started in (6 Apr 2026 → 2026). */
export function getTaxYearStartYear(reference: Date = mockNow()): number {
  const startOfTaxYear = new Date(
    reference.getFullYear(),
    TAX_YEAR_START_MONTH,
    TAX_YEAR_START_DAY,
  );
  return reference < startOfTaxYear ? reference.getFullYear() - 1 : reference.getFullYear();
}

/** "2026/27" for the tax year that began on 6 April 2026. */
export function formatTaxYearLabel(startYear: number): string {
  return `${startYear}/${String((startYear + 1) % 100).padStart(2, "0")}`;
}

/** Tax years the period selector offers — this one and the two before it. */
export function getTaxYearOptions(reference: Date = mockNow(), count = 3) {
  const currentStartYear = getTaxYearStartYear(reference);

  return Array.from({ length: count }, (_unused, index) => {
    const startYear = currentStartYear - index;
    return { startYear, label: formatTaxYearLabel(startYear) };
  });
}

export function getMtdItQuarters(reference: Date = mockNow()): MtdItQuarter[] {
  return getMtdItQuartersByStartYear(getTaxYearStartYear(reference));
}

/**
 * The four MTD IT quarterly periods for the tax year that began on 6 April of
 * `startYear`: 6 Apr–5 Jul, 6 Jul–5 Oct, 6 Oct–5 Jan, 6 Jan–5 Apr.
 * (The calendar-quarter election is not modelled.)
 */
export function getMtdItQuartersByStartYear(startYear: number): MtdItQuarter[] {
  const taxYearLabel = formatTaxYearLabel(startYear);

  // Month offsets from April of the tax year's start: Apr, Jul, Oct, Jan.
  return [0, 3, 6, 9].map((monthOffset, index) => {
    const start = new Date(startYear, TAX_YEAR_START_MONTH + monthOffset, TAX_YEAR_START_DAY);
    const end = new Date(startYear, TAX_YEAR_START_MONTH + monthOffset + 3, TAX_YEAR_START_DAY - 1);
    // Quarterly updates are due one month and seven days after the period ends.
    const due = new Date(end.getFullYear(), end.getMonth() + 1, end.getDate() + 2);
    const shortLabel = `Q${index + 1}`;
    const quarterLabel = `Quarter ${index + 1}`;
    const rangeLabel = `${shortDate(start)} - ${shortDate(end)}`;
    const periodLabel = `${shortDate(start)} – ${shortDateWithYear(end)}`;

    return {
      id: `${startYear}-q${index + 1}`,
      shortLabel,
      quarterLabel,
      rangeLabel,
      label: `${quarterLabel}: ${rangeLabel}`,
      periodLabel,
      taxYearLabel,
      dueLabel: shortDateWithYear(due),
      startValue: new Date(start).setHours(0, 0, 0, 0),
      endValue: new Date(end).setHours(23, 59, 59, 999),
    };
  });
}

/** The quarter the prototype "today" falls inside — the selector's starting value. */
export function getCurrentMtdItQuarter(reference: Date = mockNow()): MtdItQuarter {
  const quarters = getMtdItQuarters(reference);
  const now = reference.getTime();
  return (
    quarters.find((quarter) => now >= quarter.startValue && now <= quarter.endValue)
    ?? quarters[0]
  );
}

/**
 * Quarterly update deadline for a period — one month and seven days after the
 * period ends (matches dueLabel on {@link getMtdItQuartersByStartYear}).
 */
export function getMtdItQuarterDueDate(quarter: MtdItQuarter): Date {
  const end = new Date(quarter.endValue);
  return new Date(end.getFullYear(), end.getMonth() + 1, end.getDate() + 2);
}

export type NextMtdItQuarterlyReturn = {
  quarter: MtdItQuarter;
  dueDate: Date;
  /** Whole days from the reference date until the due date (0 = due today). */
  daysUntilDue: number;
};

/**
 * Next upcoming MTD for Income Tax quarterly update for the reference date.
 * Looks at this tax year and the next, so the answer stays valid near year end.
 */
export function getNextMtdItQuarterlyReturn(
  reference: Date = mockNow(),
): NextMtdItQuarterlyReturn | null {
  const startYear = getTaxYearStartYear(reference);
  const candidates = [
    ...getMtdItQuartersByStartYear(startYear),
    ...getMtdItQuartersByStartYear(startYear + 1),
  ];

  const today = new Date(reference);
  today.setHours(0, 0, 0, 0);

  for (const quarter of candidates) {
    const dueDate = getMtdItQuarterDueDate(quarter);
    dueDate.setHours(0, 0, 0, 0);
    const daysUntilDue = Math.round(
      (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (daysUntilDue >= 0) {
      return { quarter, dueDate, daysUntilDue };
    }
  }

  return null;
}

export function getMtdItQuarterById(
  id: string,
  reference: Date = mockNow(),
): MtdItQuarter | undefined {
  return getMtdItQuarters(reference).find((quarter) => quarter.id === id);
}

/** True when a transaction timestamp falls inside the quarter. */
export function isValueInMtdItQuarter(dateValue: number, quarter: MtdItQuarter): boolean {
  return dateValue >= quarter.startValue && dateValue <= quarter.endValue;
}
