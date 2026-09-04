// MOCK DATA — replace with real invoice-template settings API responses.

import {
  DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  DEFAULT_INVOICE_TEMPLATE_LAYOUT,
  type InvoiceTemplateLayoutId,
} from "./invoiceTemplateThemes";
import {
  formatDDMMMYYYY,
  mockAddDays,
  mockDaysAgo,
} from "../utils/mockDates";

export const INVOICE_PAYMENT_TERM_OPTIONS = [
  { id: "due-on-receipt", label: "Due on receipt", days: 0 },
  { id: "net-14", label: "14 days", days: 14 },
  { id: "net-30", label: "30 days", days: 30 },
  { id: "net-60", label: "60 days", days: 60 },
] as const;

export type InvoicePaymentTermId =
  (typeof INVOICE_PAYMENT_TERM_OPTIONS)[number]["id"];

export const DEFAULT_INVOICE_PAYMENT_TERM: InvoicePaymentTermId = "net-30";

export const DEFAULT_INVOICE_NOTE =
  "Thank you for supporting Rose & Rye Bakery.";

export const INVOICE_TEMPLATE_SAMPLE_LINES = [
  {
    description: "Sourdough wholesale tray",
    quantity: 2,
    unitPrice: 45,
    total: 90,
  },
  {
    description: "Same-day delivery",
    quantity: 1,
    unitPrice: 10,
    total: 10,
  },
] as const;

export const INVOICE_TEMPLATE_SAMPLE_TOTAL = INVOICE_TEMPLATE_SAMPLE_LINES.reduce(
  (sum, line) => sum + line.total,
  0,
);

export const INVOICE_TEMPLATE_SAMPLE_NUMBER = "SI-1024";

export type InvoiceSettings = {
  layout: InvoiceTemplateLayoutId;
  accentHex: string;
  paymentTermId: InvoicePaymentTermId;
  defaultNote: string;
};

export const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  layout: DEFAULT_INVOICE_TEMPLATE_LAYOUT,
  accentHex: DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  paymentTermId: DEFAULT_INVOICE_PAYMENT_TERM,
  defaultNote: DEFAULT_INVOICE_NOTE,
};

export function isInvoicePaymentTermId(
  value: unknown,
): value is InvoicePaymentTermId {
  return INVOICE_PAYMENT_TERM_OPTIONS.some((option) => option.id === value);
}

export function findInvoicePaymentTerm(id: InvoicePaymentTermId) {
  return (
    INVOICE_PAYMENT_TERM_OPTIONS.find((option) => option.id === id) ??
    INVOICE_PAYMENT_TERM_OPTIONS.find(
      (option) => option.id === DEFAULT_INVOICE_PAYMENT_TERM,
    )!
  );
}

export function formatInvoicePounds(amount: number): string {
  return amount.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatInvoiceTotal(amount: number): string {
  return `£${formatInvoicePounds(amount)}`;
}

export type InvoiceTemplatePreviewCopy = {
  invoiceNumber: string;
  invoiceDateLabel: string;
  dueDateLabel: string;
  dueTotalsLabel: string;
  paymentNote: string;
  note: string;
};

/** Sample invoice dates and payment copy for the template preview. */
export function getInvoiceTemplatePreviewCopy(
  paymentTermId: InvoicePaymentTermId = DEFAULT_INVOICE_PAYMENT_TERM,
  note: string = DEFAULT_INVOICE_NOTE,
): InvoiceTemplatePreviewCopy {
  const term = findInvoicePaymentTerm(paymentTermId);
  const invoiceDate = mockDaysAgo(2);
  const dueDate =
    term.days === 0 ? invoiceDate : mockAddDays(invoiceDate, term.days);

  const invoiceDateLabel = formatDDMMMYYYY(invoiceDate);
  const dueDateLabel =
    term.days === 0 ? "On receipt" : formatDDMMMYYYY(dueDate);

  return {
    invoiceNumber: INVOICE_TEMPLATE_SAMPLE_NUMBER,
    invoiceDateLabel,
    dueDateLabel,
    dueTotalsLabel:
      term.days === 0 ? "Due on receipt" : `Due ${dueDateLabel}`,
    paymentNote:
      term.days === 0
        ? "Payment is due on receipt of this invoice."
        : `Payment due within ${term.days} days of invoice date.`,
    note,
  };
}
