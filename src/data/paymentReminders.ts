// MOCK DATA — replace with real API responses
// PROTOTYPE: the dates and delivery outcomes are fixed for a repeatable stakeholder review.
export const PAYMENT_REVIEW_PROMPT = "Look up all unpaid sales invoices and calculate the total amount due for payment.";
export const PAYMENT_REMINDER_SEND_PROMPT = "Send 8 payment reminders";

export function isPaymentReviewPrompt(prompt: string): boolean {
  const normalised = prompt.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
  return /^(?:look up|review) all (?:unpaid|outstanding) sales invoices and calculate the total amount (?:that is )?due for payment$/.test(normalised);
}

export type ReminderInvoice = {
  id: string;
  customer: string;
  email: string;
  reference: string;
  description: string;
  dueDate: string;
  daysOverdue: number;
  amountPence: number;
  reminder: string;
  nextScheduledSendInDays: number;
};

export const reminderInvoices: ReminderInvoice[] = [
  { id: "SI-3048", customer: "Moorland Studio", email: "accounts@moorland.example", reference: "2001", description: "Studio equipment", dueDate: "26 Nov 2026", daysOverdue: 6, amountPence: 64400, reminder: "Payment reminder", nextScheduledSendInDays: 1 },
  { id: "SI-3047", customer: "West Quay Printworks", email: "", reference: "20021", description: "Print supplies", dueDate: "15 Nov 2026", daysOverdue: 17, amountPence: 42900, reminder: "Payment reminder", nextScheduledSendInDays: 2 },
  { id: "SI-3046", customer: "Briarfield Design", email: "billing@briarfield.example", reference: "BB01", description: "Laptop equipment", dueDate: "21 Nov 2026", daysOverdue: 11, amountPence: 107880, reminder: "Payment reminder", nextScheduledSendInDays: 3 },
  { id: "SI-3045", customer: "Cedar Lane Interiors", email: "finance@cedarlane.example", reference: "2001", description: "Office equipment", dueDate: "17 Nov 2026", daysOverdue: 15, amountPence: 108000, reminder: "Payment reminder", nextScheduledSendInDays: 2 },
  { id: "SI-3044", customer: "Harbour House Media", email: "accounts@harbourhouse.example", reference: "2001", description: "Display monitor", dueDate: "16 Nov 2026", daysOverdue: 16, amountPence: 120000, reminder: "Warning notice", nextScheduledSendInDays: 1 },
  { id: "SI-3043", customer: "Rook & Fern Books", email: "payments@rookfern.example", reference: "002", description: "Stationery", dueDate: "05 Nov 2026", daysOverdue: 27, amountPence: 12000, reminder: "Warning notice", nextScheduledSendInDays: 3 },
  { id: "SI-3042", customer: "Eastbank Workshop", email: "accounts@eastbank.example", reference: "001", description: "Equipment repair", dueDate: "11 Nov 2026", daysOverdue: 21, amountPence: 36000, reminder: "Legal notice", nextScheduledSendInDays: 4 },
  { id: "SI-3041", customer: "Juniper Arts Collective", email: "finance@juniperarts.example", reference: "003", description: "Print supplies", dueDate: "29 Oct 2026", daysOverdue: 34, amountPence: 10800, reminder: "Warning notice", nextScheduledSendInDays: 2 },
];

export const failedReminderIds = ["SI-3047", "SI-3046"] as const;
export const paymentReminderTotalPence = reminderInvoices.reduce((total, invoice) => total + invoice.amountPence, 0);
export const lateFeeInvoices = reminderInvoices.filter((invoice) => invoice.daysOverdue > 14);
export const lateFeeBasePence = lateFeeInvoices.reduce((total, invoice) => total + invoice.amountPence, 0);
export const suggestedLateFeePence = Math.round(lateFeeBasePence * 0.015);
export const formatReminderMoney = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);
