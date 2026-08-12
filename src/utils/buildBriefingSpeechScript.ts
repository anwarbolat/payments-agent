import type { BusinessHealthDocument } from "../data/businessHealthData";

/**
 * Spoken version of the daily brief — short enough for a ~30s listen,
 * without reading every table row aloud.
 */
export function buildBriefingSpeechScript(health: BusinessHealthDocument): string {
  const overdueCount = health.customersToChase.length;
  const overdueLabel = overdueCount === 1 ? "1 overdue invoice" : `${overdueCount} overdue invoices`;
  const billsCount = health.payablesDueSoon.length;
  const billsLabel = billsCount === 1 ? "1 bill" : `${billsCount} bills`;

  return [
    `Here is your business briefing for ${health.briefDate}.`,
    health.summary,
    `Combined cash is ${health.totalCash}. Sales this week total ${health.weekTurnover}, with ${health.todayTurnover} today.`,
    `${overdueLabel} totalling ${health.totalOverdue} need chasing.`,
    `${billsLabel} due this week total ${health.totalPayablesDueSoon}.`,
    `The ${health.vatPeriodLabel} VAT return shows ${health.vatNetDue} due by ${health.vatDueDate}.`,
    "That's everything for today.",
  ].join(" ");
}
