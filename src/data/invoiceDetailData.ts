// MOCK DATA — replace with real API responses (invoice detail documents)

import type { InvoiceDocument } from "../components/copilot-sidebar/types";

/**
 * Full invoice documents keyed by invoice number.
 * Totals must match the list row amounts in invoicesPageData.
 *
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
    from: {
      name: "Rose & Rye Bakery Ltd",
      addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
      email: "accounts@roseandrye.co.uk",
    },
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

export function getInvoiceDocument(invoiceNumber: string): InvoiceDocument | undefined {
  return INVOICE_DOCUMENTS[invoiceNumber];
}
