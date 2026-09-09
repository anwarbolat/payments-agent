// MOCK DATA — replace with real API responses

import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";
import type { InvoiceListItem } from "./invoicesPageData";

export type InvoiceActivityType = "email" | "reminder" | "payment" | "edited" | "comment" | "other";

export type InvoiceActivityItem = {
  id: string;
  type: InvoiceActivityType;
  title: string;
  actor: string;
  timestamp: string;
  preview: string;
  compareVersions?: boolean;
};

export const INVOICE_ACTIVITY_FILTERS = [
  { id: "email", label: "Emails" },
  { id: "reminder", label: "Reminders" },
  { id: "payment", label: "Payments" },
  { id: "other", label: "Other" },
] as const;

export type InvoiceActivityFilterId = (typeof INVOICE_ACTIVITY_FILTERS)[number]["id"];

const COMPARE_VERSION_IDS = new Set(["draft-1", "out-1", "over-4"]);

function activityFor(invoice: InvoiceListItem): InvoiceActivityItem[] {
  const items: InvoiceActivityItem[] = [
    {
      id: `${invoice.id}-created`,
      type: "other",
      title: "Invoice created",
      actor: "Rose Hudson",
      timestamp: invoice.invoiceDate,
      preview: `${invoice.number} added for ${invoice.customer}.`,
    },
  ];

  if (invoice.lifecycleStatus !== "draft") {
    items.push({
      id: `${invoice.id}-sent`,
      type: "email",
      title: "Invoice emailed",
      actor: "Rose Hudson",
      timestamp: invoice.invoiceDate,
      preview: `Sent to ${invoice.customerEmail}.`,
    });
  }

  if (invoice.lifecycleStatus === "viewed" || invoice.lifecycleStatus === "part-paid" || invoice.lifecycleStatus === "paid") {
    items.push({
      id: `${invoice.id}-viewed`,
      type: "email",
      title: "Viewed by customer",
      actor: invoice.customer,
      timestamp: invoice.invoiceDate,
      preview: `${invoice.customer} opened the invoice.`,
    });
  }

  if (invoice.status === "overdue" || invoice.lifecycleStatus === "overdue") {
    items.push({
      id: `${invoice.id}-reminder`,
      type: "reminder",
      title: "Reminder sent",
      actor: "Rose Hudson",
      timestamp: formatDDMMMYYYY(mockDaysAgo(Math.max(1, (invoice.daysOverdue ?? 5) - 2))),
      preview: `Payment reminder emailed to ${invoice.customerEmail}.`,
    });
  }

  if (invoice.lifecycleStatus === "part-paid" || invoice.lifecycleStatus === "paid") {
    const paidAmount = invoice.totalGbp - invoice.outstandingGbp;
    items.push({
      id: `${invoice.id}-payment`,
      type: "payment",
      title: invoice.lifecycleStatus === "paid" ? "Payment received" : "Part payment received",
      actor: invoice.customer,
      timestamp: invoice.paidDate ?? formatDDMMMYYYY(mockDaysAgo(3)),
      preview: `£${paidAmount.toFixed(2)} allocated to ${invoice.number}.`,
    });
  }

  if (invoice.status === "voided") {
    items.push({
      id: `${invoice.id}-voided`,
      type: "other",
      title: "Invoice voided",
      actor: "Rose Hudson",
      timestamp: invoice.invoiceDate,
      preview: `${invoice.number} was voided and removed from outstanding.`,
    });
  }

  if (COMPARE_VERSION_IDS.has(invoice.id)) {
    items.push({
      id: `${invoice.id}-edited`,
      type: "edited",
      title: "Invoice edited",
      actor: "Rose Hudson",
      timestamp: invoice.invoiceDate,
      preview: "Reference and delivery notes were updated.",
      compareVersions: true,
    });
  }

  return items.sort((left, right) => right.timestamp.localeCompare(left.timestamp));
}

const ACTIVITY_BY_INVOICE_ID: Record<string, InvoiceActivityItem[]> = {};

export function getInvoiceActivity(invoice: InvoiceListItem): InvoiceActivityItem[] {
  if (!ACTIVITY_BY_INVOICE_ID[invoice.id]) {
    ACTIVITY_BY_INVOICE_ID[invoice.id] = activityFor(invoice);
  }
  return ACTIVITY_BY_INVOICE_ID[invoice.id];
}

export function activityMatchesFilter(
  item: InvoiceActivityItem,
  selectedIds: ReadonlySet<InvoiceActivityFilterId>,
) {
  if (selectedIds.size === 0 || selectedIds.size === INVOICE_ACTIVITY_FILTERS.length) {
    return true;
  }
  if (item.type === "email") return selectedIds.has("email");
  if (item.type === "reminder") return selectedIds.has("reminder");
  if (item.type === "payment") return selectedIds.has("payment");
  return selectedIds.has("other");
}
