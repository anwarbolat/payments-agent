// MOCK DATA — replace with real API responses (invoice detail documents)

import type { InvoiceDocument } from "../components/copilot-sidebar/types";

/**
 * Full invoice documents keyed by invoice number.
 * Totals must match the list row amounts in invoicesPageData.
 *
 * SI-2851: net £260.00 + VAT £52.00 = £312.00
 */
export const INVOICE_DOCUMENTS: Record<string, InvoiceDocument> = {
  "SI-2806": {
    invoiceNumber: "SI-2806",
    issueDate: "19 Jul 2026",
    dueDate: "02 Aug 2026",
    status: "Paid",
    sentStatus: "Sent",
    paymentTermsLabel: "Net 14",
    from: {
      name: "Rose & Rye Bakery Ltd",
      addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
      email: "accounts@roseandrye.co.uk",
    },
    billTo: {
      name: "IKEA Business",
      addressLines: ["6 Glover Drive", "London", "N18 3HF"],
      email: "business.accounts@ikea.co.uk",
    },
    deliverTo: {
      name: "IKEA Business",
      addressLines: ["6 Glover Drive", "London", "N18 3HF"],
      email: "business.accounts@ikea.co.uk",
    },
    lineItems: [
      {
        description: "Bakery counter catering",
        quantity: 1,
        unitPrice: "£344.08",
        amount: "£344.08",
        vatRate: "20%",
        vatAmount: "£68.82",
      },
    ],
    subtotal: "£344.08",
    vatRate: "20%",
    vatAmount: "£68.82",
    total: "£412.90",
    notes: "Matched to the bank transaction dated 02 Aug 2026.",
  },
  "SI-2809": {
    invoiceNumber: "SI-2809",
    issueDate: "17 Jul 2026",
    dueDate: "31 Jul 2026",
    status: "Paid",
    sentStatus: "Sent",
    paymentTermsLabel: "Net 14",
    from: {
      name: "Rose & Rye Bakery Ltd",
      addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
      email: "accounts@roseandrye.co.uk",
    },
    billTo: {
      name: "Booker Wholesale",
      addressLines: ["Irthlingborough Road", "Wellingborough", "NN8 1LT"],
      email: "accounts@booker.co.uk",
    },
    deliverTo: {
      name: "Booker Wholesale",
      addressLines: ["Irthlingborough Road", "Wellingborough", "NN8 1LT"],
      email: "accounts@booker.co.uk",
    },
    lineItems: [
      {
        description: "Wholesale bakery order",
        quantity: 1,
        unitPrice: "£533.33",
        amount: "£533.33",
        vatRate: "20%",
        vatAmount: "£106.67",
      },
    ],
    subtotal: "£533.33",
    vatRate: "20%",
    vatAmount: "£106.67",
    total: "£640.00",
    notes: "Matched to the bank transaction dated 31 Jul 2026.",
  },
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
