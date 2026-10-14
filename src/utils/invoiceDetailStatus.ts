import type { PillProps } from "carbon-react/lib/components/pill";
import {
  INVOICE_LIFECYCLE_LABELS,
  type InvoiceListItem,
} from "../data/invoicesPageData";
import { mockDaysUntil, parseDDMMMYYYY } from "./mockDates";

/**
 * What the detail page leads with for each lifecycle state:
 * the one figure that matters, a status pill, and a plain-language sentence.
 */
export type InvoiceStatusSummary = {
  pillLabel: string;
  pillVariant: NonNullable<PillProps["colorVariant"]>;
  amountLabel: string;
  amountGbp: number;
  paidGbp: number;
  /** Emphasised opening clause, e.g. "Overdue by 12 days". */
  lead?: { text: string; tone: "negative" | "positive" };
  sentence: string;
  /** Show the received-of-total bar (part-paid only). */
  showProgress: boolean;
  /** Amount no longer owed — rendered muted and struck through. */
  cancelled: boolean;
};

const PILL_VARIANTS: Record<InvoiceListItem["lifecycleStatus"], InvoiceStatusSummary["pillVariant"]> = {
  draft: "neutral",
  sent: "information",
  viewed: "information",
  "part-paid": "warning",
  overdue: "negative",
  paid: "positive",
  voided: "neutral",
};

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function daysPastDue(invoice: InvoiceListItem): number {
  if (invoice.daysOverdue) return invoice.daysOverdue;
  const due = parseDDMMMYYYY(invoice.dueDate);
  return due ? Math.max(0, -mockDaysUntil(due)) : 0;
}

function dueSentence(invoice: InvoiceListItem): string {
  const due = parseDDMMMYYYY(invoice.dueDate);
  const days = due ? mockDaysUntil(due) : null;
  if (days === null) return `Due ${invoice.dueDate}.`;
  if (days === 0) return "Due today.";
  if (days === 1) return `Due tomorrow, ${invoice.dueDate}.`;
  return `Due in ${plural(days, "day")}, on ${invoice.dueDate}.`;
}

export function getInvoiceStatusSummary(invoice: InvoiceListItem): InvoiceStatusSummary {
  const paidGbp = Math.round((invoice.totalGbp - invoice.outstandingGbp) * 100) / 100;
  const base = {
    pillLabel: INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus],
    pillVariant: PILL_VARIANTS[invoice.lifecycleStatus],
    amountLabel: "Amount due",
    amountGbp: invoice.outstandingGbp,
    paidGbp,
    showProgress: false,
    cancelled: false,
  };
  const overdueDays = daysPastDue(invoice);
  const overdueLead =
    overdueDays > 0
      ? { text: `Overdue by ${plural(overdueDays, "day")}.`, tone: "negative" as const }
      : undefined;

  switch (invoice.lifecycleStatus) {
    case "draft":
      return {
        ...base,
        amountLabel: "Draft total",
        amountGbp: invoice.totalGbp,
        paidGbp: 0,
        sentence: "Not sent yet. Convert it to start collecting payment.",
      };
    case "paid":
      return {
        ...base,
        amountLabel: "Paid",
        amountGbp: invoice.totalGbp,
        lead: {
          text: invoice.paidDate ? `Paid in full on ${invoice.paidDate}.` : "Paid in full.",
          tone: "positive",
        },
        sentence: "Nothing left to collect.",
      };
    case "voided":
      return {
        ...base,
        amountLabel: "Voided",
        amountGbp: invoice.totalGbp,
        paidGbp: 0,
        cancelled: true,
        sentence: "No longer owed. Kept for your records.",
      };
    case "part-paid":
      return {
        ...base,
        lead: overdueLead,
        showProgress: true,
        sentence: overdueLead ? `Was due on ${invoice.dueDate}.` : dueSentence(invoice),
      };
    default:
      if (overdueLead) {
        return { ...base, lead: overdueLead, sentence: `Was due on ${invoice.dueDate}.` };
      }
      return {
        ...base,
        sentence: `${dueSentence(invoice)} ${
          invoice.lifecycleStatus === "viewed"
            ? "The customer has viewed it."
            : `Sent to ${invoice.customerEmail}.`
        }`,
      };
  }
}
