// MOCK DATA — replace with real API responses (invoice detail documents)

import type { InvoiceDocument } from "../components/copilot-sidebar/types";
import {
  formatInvoiceGbp,
  INVOICE_LIFECYCLE_LABELS,
  INVOICE_LIST,
  resolveInvoiceListItem,
  type InvoiceListItem,
} from "./invoicesPageData";

const ROSE_AND_RYE = {
  name: "Rose & Rye Bakery Ltd",
  addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
  email: "accounts@roseandrye.co.uk",
};

const BAKERY_LINES = [
  "Deli sandwich platters",
  "Sourdough loaves",
  "Pastry assortment",
  "Soft drinks crate",
  "Wholesale bakery order",
  "Catering counter order",
] as const;

/**
 * Hand-authored documents — totals must match the list row.
 * SI-2851: net £260.00 + VAT £52.00 = £312.00
 */
export const INVOICE_DOCUMENTS: Record<string, InvoiceDocument> = {
  "SI-2851": {
    invoiceNumber: "SI-2851",
    issueDate: "21 Jul 2026",
    dueDate: "04 Aug 2026",
    status: "Draft",
    sentStatus: "Unsent",
    paymentTermsLabel: "Net 14",
    from: ROSE_AND_RYE,
    billTo: {
      name: "Greenwich Deli Co",
      addressLines: ["88 Trafalgar Road", "London", "SE10 9UW"],
      email: "orders@greenwichdeli.co.uk",
    },
    deliverTo: {
      name: "Greenwich Deli Co",
      addressLines: ["88 Trafalgar Road", "London", "SE10 9UW"],
      email: "orders@greenwichdeli.co.uk",
    },
    lineItems: [
      {
        description: "Deli sandwich platters",
        quantity: 4,
        unitPrice: "£40.00",
        amount: "£160.00",
        vatRate: "20%",
        vatAmount: "£32.00",
      },
      {
        description: "Soft drinks crate",
        quantity: 2,
        unitPrice: "£50.00",
        amount: "£100.00",
        vatRate: "20%",
        vatAmount: "£20.00",
      },
    ],
    subtotal: "£260.00",
    vatRate: "20%",
    vatAmount: "£52.00",
    total: "£312.00",
    notes: "Draft — confirm delivery window before sending. Payment due within 14 days.",
  },
};

function gbp(amount: number) {
  return formatInvoiceGbp(amount);
}

export function buildInvoiceDocument(invoice: InvoiceListItem): InvoiceDocument {
  const authored = INVOICE_DOCUMENTS[invoice.number];
  if (authored && invoice.id === "draft-1") {
    return {
      ...authored,
      status: INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus],
    };
  }

  const net = Math.round((invoice.totalGbp / 1.2) * 100) / 100;
  const vat = Math.round((invoice.totalGbp - net) * 100) / 100;
  // Two lines so the detail page shows a realistic table; amounts must sum to the row total.
  const firstNet = Math.round(net * 0.65 * 100) / 100;
  const secondNet = Math.round((net - firstNet) * 100) / 100;
  const firstVat = Math.round(firstNet * 0.2 * 100) / 100;
  const secondVat = Math.round((vat - firstVat) * 100) / 100;
  const firstDescription = BAKERY_LINES[invoice.id.length % BAKERY_LINES.length];
  const secondDescription = BAKERY_LINES[(invoice.id.length + 2) % BAKERY_LINES.length];

  return {
    invoiceNumber: invoice.number,
    issueDate: invoice.invoiceDate,
    dueDate: invoice.dueDate,
    status: INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus],
    sentStatus: invoice.lifecycleStatus === "draft" ? "Unsent" : "Sent",
    paymentTermsLabel: "Net 14",
    from: ROSE_AND_RYE,
    billTo: {
      name: invoice.customer,
      addressLines: invoice.addressLines,
      email: invoice.customerEmail,
    },
    deliverTo: {
      name: invoice.customer,
      addressLines: invoice.shippingAddressLines,
      email: invoice.customerEmail,
    },
    lineItems: [
      {
        description: firstDescription,
        quantity: 1,
        unitPrice: gbp(firstNet),
        amount: gbp(firstNet),
        vatRate: "20%",
        vatAmount: gbp(firstVat),
      },
      {
        description: secondDescription,
        quantity: 1,
        unitPrice: gbp(secondNet),
        amount: gbp(secondNet),
        vatRate: "20%",
        vatAmount: gbp(secondVat),
      },
    ],
    subtotal: gbp(net),
    vatRate: "20%",
    vatAmount: gbp(vat),
    total: gbp(invoice.totalGbp),
    notes:
      invoice.lifecycleStatus === "draft"
        ? "Draft — confirm delivery window before sending. Payment due within 14 days."
        : invoice.lifecycleStatus === "voided"
          ? "This invoice was voided and is kept for your records."
          : "Payment due within 14 days.",
  };
}

export function getInvoiceDocument(
  invoiceKey: string,
  invoices: readonly InvoiceListItem[] = INVOICE_LIST,
): InvoiceDocument | undefined {
  const item = resolveInvoiceListItem(invoiceKey, invoices);
  if (item) return buildInvoiceDocument(item);
  return INVOICE_DOCUMENTS[invoiceKey];
}
