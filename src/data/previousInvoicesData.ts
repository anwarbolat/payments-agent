// MOCK DATA — replace with real API responses

import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

export type PreviousInvoiceLineItem = {
  description: string;
  quantity: number;
  unitPrice: number;
};

export type PreviousInvoice = {
  invoiceNumber: string;
  issueDate: string;
  paymentTermsDays: number;
  customerName: string;
  customerEmail: string;
  billingAddressLine1: string;
  billingCity: string;
  billingPostcode: string;
  billingCountry: string;
  lineItems: PreviousInvoiceLineItem[];
  notes: string;
};

/**
 * Most recent sales invoice per customer — used by Copilot "duplicate my last
 * invoice" prompts. Greenfield Café's total (£367.40) matches the outstanding
 * balance and last-invoice date on the Customers list (`entityListPagesData`).
 */
export const LAST_INVOICES_BY_CUSTOMER: readonly PreviousInvoice[] = [
  {
    invoiceNumber: "SI-2866",
    issueDate: formatDDMMMYYYY(mockDaysAgo(8)),
    paymentTermsDays: 14,
    customerName: "Greenfield Café",
    customerEmail: "accounts@greenfieldcafe.co.uk",
    billingAddressLine1: "27 Fossgate",
    billingCity: "York",
    billingPostcode: "YO1 9TA",
    billingCountry: "GB",
    lineItems: [
      { description: "Butter croissants", quantity: 48, unitPrice: 2.75 },
      { description: "Sourdough loaves", quantity: 24, unitPrice: 4.5 },
      { description: "Pain au chocolat", quantity: 24, unitPrice: 3.1 },
      { description: "Cinnamon buns", quantity: 12, unitPrice: 3.25 },
      { description: "Early morning delivery", quantity: 1, unitPrice: 14 },
    ],
    notes: "Weekly wholesale order. Payment within 14 days by bank transfer.",
  },
];

export function findLastInvoiceForCustomer(customerName: string): PreviousInvoice | null {
  const normalized = normalizeCustomerName(customerName);
  if (!normalized) return null;
  return (
    LAST_INVOICES_BY_CUSTOMER.find(
      (invoice) => normalizeCustomerName(invoice.customerName) === normalized,
    ) ?? null
  );
}

/** Lowercase, accent-free, no punctuation — so "greenfield cafe" finds "Greenfield Café". */
function normalizeCustomerName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
