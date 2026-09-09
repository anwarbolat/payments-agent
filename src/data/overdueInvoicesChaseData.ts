// MOCK DATA — replace with real API responses

import type { InvoiceRow } from "../components/copilot-sidebar/types";
import type { ThreadedChoiceQuestion } from "../components/ChoicePicker";
import { ROSE_AND_RYE_BUSINESS_HEALTH } from "./businessHealthData";
import { mockSlashedDate, MOCK_MONTH } from "../utils/mockDates";

export type OverdueChaseCustomer = {
  id: string;
  customer: string;
  contactName: string;
  invoiceId: string;
  outstanding: string;
  outstandingValue: number;
  daysOverdue: number;
  email: string;
};

/** Sorted by outstanding amount (desc), then days overdue (desc). */
export const OVERDUE_CHASE_CUSTOMERS: OverdueChaseCustomer[] = [
  {
    id: "chase-savory",
    customer: "Savory Sweets",
    contactName: "Ava Roberts",
    invoiceId: "SI-521",
    outstanding: "£300.00",
    outstandingValue: 300,
    daysOverdue: 5,
    email: "accounts@savorysweets.co.uk",
  },
  {
    id: "chase-whisk",
    customer: "Whisk & Whip",
    contactName: "Ellie Turner",
    invoiceId: "SI-482",
    outstanding: "£200.50",
    outstandingValue: 200.5,
    daysOverdue: 12,
    email: "ellie.turner@whiskandwhip.co.uk",
  },
  {
    id: "chase-cookie",
    customer: "The Cookie Jar",
    contactName: "Noah Evans",
    invoiceId: "SI-193",
    outstanding: "£175.25",
    outstandingValue: 175.25,
    daysOverdue: 9,
    email: "accounts@thecookiejar.co.uk",
  },
];

export const OVERDUE_CHASE_TOTAL = ROSE_AND_RYE_BUSINESS_HEALTH.totalOverdue;

const CHASE_INVOICE_ID_PATTERN = /\bSI-\d+\b/gi;

export function formatChaseTotal(customers: readonly OverdueChaseCustomer[]): string {
  const total = customers.reduce((sum, customer) => sum + customer.outstandingValue, 0);
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(total);
}

/** Customers in chase order — filtered when invoice IDs are provided. */
export function getChaseCustomers(
  invoiceIds?: readonly string[],
): readonly OverdueChaseCustomer[] {
  if (!invoiceIds?.length) {
    return OVERDUE_CHASE_CUSTOMERS;
  }

  const idSet = new Set(invoiceIds.map((id) => id.toUpperCase()));
  return OVERDUE_CHASE_CUSTOMERS.filter((customer) =>
    idSet.has(customer.invoiceId.toUpperCase()),
  );
}

export function parseChaseInvoiceIdsFromMessage(text: string): string[] | null {
  const normalized = text.trim();
  const chaseMatch = normalized.match(/^chase invoices?\s+(.+)/i);
  if (!chaseMatch?.[1]) {
    return null;
  }

  const ids = [...chaseMatch[1].matchAll(CHASE_INVOICE_ID_PATTERN)].map((match) =>
    match[0].toUpperCase(),
  );

  return ids.length > 0 ? ids : null;
}

export function resolveChaseInvoiceIds(
  userText: string,
  selectedInvoiceIds?: readonly string[],
): readonly string[] | undefined {
  const parsedIds = parseChaseInvoiceIdsFromMessage(userText);
  if (parsedIds?.length) {
    return parsedIds;
  }

  if (selectedInvoiceIds?.length) {
    return selectedInvoiceIds;
  }

  return undefined;
}

export const CHASE_STYLE_QUESTION: ThreadedChoiceQuestion = {
  id: "chase-style",
  prompt: "How would you like to chase these customers?",
  options: [
    { id: "generic", label: "One email covering all overdue invoices" },
    { id: "personalised", label: "Personalised email for each customer" },
  ],
};

export const CHASE_EXTRA_QUESTION: ThreadedChoiceQuestion = {
  id: "chase-extra",
  prompt: "Should I mention anything else in the reminder?",
  options: [
    { id: "none", label: "No — keep it standard" },
    { id: "payment-plan", label: "Offer a payment plan if helpful" },
    { id: "pause-orders", label: "Note we may pause further orders" },
  ],
};

export function buildOverdueChaseInvoiceRows(): InvoiceRow[] {
  return OVERDUE_CHASE_CUSTOMERS.map((row) => ({
    id: row.invoiceId,
    date: mockSlashedDate(MOCK_MONTH.lastMonth, 12),
    customer: row.customer,
    total: row.outstanding,
    outstanding: row.outstanding,
    issued: "Yes",
    status: "Overdue",
    daysOverdue: row.daysOverdue,
  }));
}

export function parseChaseExtraNote(optionId: string, label: string): string | undefined {
  if (optionId === "payment-plan") {
    return "If it helps, we can agree a short payment plan — just reply and we will arrange something that works.";
  }
  if (optionId === "pause-orders") {
    return "Please note we may need to pause further orders until the balance is cleared.";
  }
  if (optionId === "none") {
    return undefined;
  }
  return label.trim() || undefined;
}

export function parseChaseQuickPickAnswers(userBlock: string): {
  style: "generic" | "personalised" | null;
  extraNote?: string;
} {
  const styleMatch = userBlock.match(
    /How would you like to chase these customers\?\nA: (.+?)(?:\n\n|$)/s,
  );
  const extraMatch = userBlock.match(
    /Should I mention anything else in the reminder\?\nA: (.+?)(?:\n\n|$)/s,
  );

  const styleLabel = styleMatch?.[1]?.trim() ?? "";
  const style = styleLabel.toLowerCase().includes("personalised")
    ? "personalised"
    : styleLabel.toLowerCase().includes("one email")
      ? "generic"
      : null;

  let extraNote: string | undefined;
  if (extraMatch?.[1]) {
    const extraLabel = extraMatch[1].trim();
    if (extraLabel.toLowerCase().includes("payment plan")) {
      extraNote = parseChaseExtraNote("payment-plan", extraLabel);
    } else if (extraLabel.toLowerCase().includes("pause")) {
      extraNote = parseChaseExtraNote("pause-orders", extraLabel);
    }
  }

  return { style, extraNote };
}
