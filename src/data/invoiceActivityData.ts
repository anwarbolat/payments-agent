// MOCK DATA — replace with real API responses

import { formatDDMMMYYYY, mockDaysAgo, parseDDMMMYYYY } from "../utils/mockDates";
import { formatInvoiceGbp, type InvoiceListItem } from "./invoicesPageData";

export type InvoiceActivityType = "email" | "reminder" | "payment" | "edited" | "comment" | "other";

export type InvoiceActivityItem = {
  id: string;
  type: InvoiceActivityType;
  title: string;
  actor: string;
  timestamp: string;
  /** Clock time shown beside the date (e.g. 4:53 pm). Omitted in mock data is filled in the UI. */
  time?: string;
  preview: string;
  compareVersions?: boolean;
};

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
      timestamp: invoice.lastPaymentDate ?? invoice.paidDate ?? formatDDMMMYYYY(mockDaysAgo(3)),
      preview: `${formatInvoiceGbp(paidAmount)} allocated to ${invoice.number}.`,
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

  // Newest first; same-day events keep their natural order reversed (viewed → sent → created).
  return items
    .map((item, index) => ({ item, index, time: parseDDMMMYYYY(item.timestamp)?.getTime() ?? 0 }))
    .sort((left, right) => right.time - left.time || right.index - left.index)
    .map(({ item }) => item);
}

const ACTIVITY_BY_INVOICE_ID: Record<string, InvoiceActivityItem[]> = {};

/** Keyed by state as well as id so payments or voids recorded in-session show up. */
export function getInvoiceActivity(invoice: InvoiceListItem): InvoiceActivityItem[] {
  const key = `${invoice.id}:${invoice.lifecycleStatus}:${invoice.outstandingGbp}`;
  if (!ACTIVITY_BY_INVOICE_ID[key]) {
    ACTIVITY_BY_INVOICE_ID[key] = activityFor(invoice);
  }
  return ACTIVITY_BY_INVOICE_ID[key];
}
