// MOCK DATA — Copilot canned reply for the next MTD Income Tax quarterly update.

import { PRODUCT_SHELL_ROUTES } from "./productShellNav";
import {
  getNextMtdItQuarterlyReturn,
  type NextMtdItQuarterlyReturn,
} from "./mtdItQuartersData";

function formatDaysFromToday(daysUntilDue: number): string {
  if (daysUntilDue === 0) return "due today";
  if (daysUntilDue === 1) return "1 day from today";
  return `${daysUntilDue} days from today`;
}

/**
 * Matches prompts like:
 * - "When is my next quarterly return due?"
 * - "When's my next quarterly update?"
 * - "When is the next MTD quarterly return due"
 */
export function isNextQuarterlyReturnDuePrompt(content: string): boolean {
  const normalized = content
    .trim()
    .toLowerCase()
    .replace(/[?.!]+$/g, "")
    .replace(/\s+/g, " ");

  if (!normalized) return false;

  const asksWhen =
    /\bwhen(?:'s| is)\b/.test(normalized) ||
    /\bdue\s+date\b/.test(normalized) ||
    /\bhow\s+many\s+days\b/.test(normalized);

  const mentionsQuarterlyReturn =
    /\bquarterly\s+(?:return|update|obligation)\b/.test(normalized) ||
    /\bmtd\b.*\bquarter(?:ly)?\b/.test(normalized) ||
    /\bnext\s+quarter(?:ly)?\s+(?:return|update)\b/.test(normalized);

  return asksWhen && mentionsQuarterlyReturn;
}

/** Chat copy for the next MTD Income Tax quarterly update. */
export function buildNextQuarterlyReturnDueContent(
  nextReturn: NextMtdItQuarterlyReturn = getNextMtdItQuarterlyReturn()!,
): string {
  const { quarter, daysUntilDue } = nextReturn;
  const timing =
    daysUntilDue === 0
      ? "That's due today."
      : `That's ${formatDaysFromToday(daysUntilDue)}.`;

  return [
    `Your next Making Tax Digital for Income Tax quarterly update is due on ${quarter.dueLabel}. ${timing}`,
    "",
    `It covers ${quarter.quarterLabel} of the ${quarter.taxYearLabel} tax year (${quarter.periodLabel}).`,
  ].join("\n");
}

/** Link pod under the reply — opens only when the user chooses it. */
export function getNextQuarterlyReturnNavigationLink() {
  return {
    title: "View quarterly return",
    path: PRODUCT_SHELL_ROUTES.incomeTax,
  } as const;
}
