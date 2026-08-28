import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  INVOICE_TEMPLATE_SAMPLE_LINES,
  INVOICE_TEMPLATE_SAMPLE_TOTAL,
  formatInvoiceTotal,
  getInvoiceTemplatePreviewCopy,
} from "./invoiceSettingsData";
import { formatDDMMMYYYY, mockAddDays, mockDaysAgo } from "../utils/mockDates";

describe("invoice settings preview data", () => {
  it("keeps sample line totals equal to the displayed invoice total", () => {
    const lineTotal = INVOICE_TEMPLATE_SAMPLE_LINES.reduce(
      (sum, line) => sum + line.quantity * line.unitPrice,
      0,
    );
    const storedTotal = INVOICE_TEMPLATE_SAMPLE_LINES.reduce(
      (sum, line) => sum + line.total,
      0,
    );

    expect(lineTotal).toBe(100);
    expect(storedTotal).toBe(lineTotal);
    expect(INVOICE_TEMPLATE_SAMPLE_TOTAL).toBe(lineTotal);
    expect(formatInvoiceTotal(INVOICE_TEMPLATE_SAMPLE_TOTAL)).toBe("£100.00");
  });

  it("uses the same layout tabs and colour palette on the settings page as the Copilot canvas", () => {
    const settingsPage = readFileSync(
      new URL("../pages/settings/InvoicingSettingsPage.tsx", import.meta.url),
      "utf8",
    );

    expect(settingsPage).toContain("ListPageStatusControl");
    expect(settingsPage).toContain("INVOICE_TEMPLATE_LAYOUT_OPTIONS");
    expect(settingsPage).toContain("InvoiceColourPalette");
    expect(settingsPage).not.toContain("TileSelect");
    expect(settingsPage).not.toContain("SimpleColorPicker");
  });

  it("dates the 30-day preview from the sample invoice date", () => {
    const invoiceDate = mockDaysAgo(2);
    const copy = getInvoiceTemplatePreviewCopy("net-30");

    expect(copy.invoiceDateLabel).toBe(formatDDMMMYYYY(invoiceDate));
    expect(copy.dueDateLabel).toBe(formatDDMMMYYYY(mockAddDays(invoiceDate, 30)));
    expect(copy.dueTotalsLabel).toBe(`Due ${copy.dueDateLabel}`);
    expect(copy.paymentNote).toBe("Payment due within 30 days of invoice date.");
  });

  it("uses on-receipt copy when payment is due immediately", () => {
    const copy = getInvoiceTemplatePreviewCopy("due-on-receipt", "Please pay promptly.");

    expect(copy.dueDateLabel).toBe("On receipt");
    expect(copy.dueTotalsLabel).toBe("Due on receipt");
    expect(copy.paymentNote).toBe("Payment is due on receipt of this invoice.");
    expect(copy.note).toBe("Please pay promptly.");
  });

  it("renders the shared preview in the Copilot canvas without duplicating the document", () => {
    const canvas = readFileSync(
      new URL("../components/copilot-sidebar/CopilotInvoiceTemplateCanvas.tsx", import.meta.url),
      "utf8",
    );

    expect(canvas).toContain("<InvoiceTemplatePreview");
    expect(canvas).not.toContain("invoice-template-preview__header");
  });
});
