import { describe, expect, it } from "vitest";
import { detailHeaderActions } from "../data/invoiceActions";
import { buildInvoiceDocument } from "../data/invoiceDetailData";
import { INVOICE_LIST } from "../data/invoicesPageData";
import { getInvoiceStatusSummary } from "./invoiceDetailStatus";

const pence = (label: string) => Math.round(Number(label.replace(/[£,]/g, "")) * 100);

describe("invoice detail page", () => {
  it("line items, VAT, and totals add up for every invoice", () => {
    for (const invoice of INVOICE_LIST) {
      const document = buildInvoiceDocument(invoice);
      const net = document.lineItems.reduce((sum, line) => sum + pence(line.amount), 0);
      const vat = document.lineItems.reduce((sum, line) => sum + pence(line.vatAmount), 0);
      expect(net, invoice.number).toBe(pence(document.subtotal));
      expect(vat, invoice.number).toBe(pence(document.vatAmount));
      expect(net + vat, invoice.number).toBe(pence(document.total));
    }
  });

  it("paid plus amount due equals the invoice total once sent", () => {
    for (const invoice of INVOICE_LIST) {
      const summary = getInvoiceStatusSummary(invoice);
      if (summary.cancelled || invoice.lifecycleStatus === "draft") continue;
      expect(
        Math.round((summary.paidGbp + invoice.outstandingGbp) * 100),
        invoice.number,
      ).toBe(Math.round(invoice.totalGbp * 100));
    }
  });

  it("covers every lifecycle state with a summary and a primary action", () => {
    const states = new Set(INVOICE_LIST.map((invoice) => invoice.lifecycleStatus));
    expect([...states].sort()).toEqual(
      ["draft", "overdue", "paid", "part-paid", "sent", "viewed", "voided"],
    );
    for (const invoice of INVOICE_LIST) {
      expect(getInvoiceStatusSummary(invoice).sentence, invoice.number).not.toBe("");
      const { primary, menu } = detailHeaderActions(invoice);
      expect(primary, invoice.number).not.toBeNull();
      expect(menu.some((item) => item.id === primary?.id)).toBe(false);
    }
  });
});
