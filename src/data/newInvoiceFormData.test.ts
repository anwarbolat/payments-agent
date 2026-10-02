import { describe, expect, it } from "vitest";
import {
  buildCreateInvoiceAssistantContent,
  buildDuplicateInvoiceAssistantContent,
  emptyNewInvoiceDraft,
  getNewInvoiceDraftDisplayRows,
  getNewInvoiceDraftLineItemLines,
  getNewInvoiceSubtotal,
  newInvoiceDraftHasEnteredData,
  parseCreateInvoicePrompt,
  parseDuplicateLastInvoicePrompt,
} from "./newInvoiceFormData";
import { LAST_INVOICES_BY_CUSTOMER } from "./previousInvoicesData";

describe("parseCreateInvoicePrompt", () => {
  it("matches the create-invoice skill prompt and opens an empty draft", () => {
    const draft = parseCreateInvoicePrompt(
      "/create-invoice Create a sales invoice for a customer. Ask for all the information needed to create this.",
    );

    expect(draft).toEqual(emptyNewInvoiceDraft());
    expect(newInvoiceDraftHasEnteredData(draft!)).toBe(false);
  });

  it("matches a plain create sales invoice ask", () => {
    const draft = parseCreateInvoicePrompt("Create a sales invoice for a customer");

    expect(draft).not.toBeNull();
    expect(draft?.customerName).toBe("");
  });

  it("prefills customer name, items, and due date", () => {
    const draft = parseCreateInvoicePrompt(
      "Create an invoice for Greenfield Café for 24 croissants due 25 Apr 2026",
    );

    expect(draft).toMatchObject({
      customerName: "Greenfield Café",
      lineItems: [{ description: "Croissants", quantity: "24", unitPrice: "2.75" }],
      dueDate: "25 Apr 2026",
    });
  });

  it("prefills address and email when provided", () => {
    const draft = parseCreateInvoicePrompt(
      "Create an invoice for Kyle Mayne, email kyle@roseandrye.co.uk, address is 12 High Street, York, YO1 7HH, due next week",
    );

    expect(draft).toMatchObject({
      customerName: "Kyle Mayne",
      customerEmail: "kyle@roseandrye.co.uk",
      billingAddressLine1: "12 High Street",
      billingCity: "York",
      billingPostcode: "YO1 7HH",
      dueDate: "next week",
    });
  });

  it("gives each requested product its own line item", () => {
    const draft = parseCreateInvoicePrompt(
      "Create an invoice for Greenfield Café for 24 croissants and 12 sourdough loaves",
    );

    expect(draft?.customerName).toBe("Greenfield Café");
    expect(draft?.lineItems).toEqual([
      { description: "Croissants", quantity: "24", unitPrice: "2.75" },
      { description: "Sourdough Loaves", quantity: "12", unitPrice: "4.50" },
    ]);
    expect(getNewInvoiceSubtotal(draft!)).toBe(120);
  });

  it("prefills Canny Cakes when selling a quantity of items", () => {
    const draft = parseCreateInvoicePrompt(
      "create an invoice for canny cakes selling 12 cakes",
    );

    expect(draft).toMatchObject({
      customerName: "Canny Cakes",
      lineItems: [{ description: "Cakes", quantity: "12" }],
    });
  });

  it("leaves the exact Canny Cakes welcome demo for its canvas workflow", () => {
    expect(parseCreateInvoicePrompt("Create an invoice to Canny Cakes")).toBeNull();
  });

  it("builds display rows for the Copilot pod", () => {
    const draft = parseCreateInvoicePrompt(
      "Create an invoice for Greenfield Café for 24 croissants due 25 Apr 2026",
    );
    const rows = getNewInvoiceDraftDisplayRows(draft!);

    expect(rows).toEqual(
      expect.arrayContaining([
        { label: "Customer name", value: "Greenfield Café" },
        { label: "Line items", value: "24 × Croissants at £2.75" },
        { label: "Due date", value: "25 Apr 2026" },
      ]),
    );
  });
});

describe("parseDuplicateLastInvoicePrompt", () => {
  const greenfieldLastInvoice = LAST_INVOICES_BY_CUSTOMER.find(
    (invoice) => invoice.customerName === "Greenfield Café",
  )!;

  it("copies every line from Greenfield Café's last invoice", () => {
    const request = parseDuplicateLastInvoicePrompt(
      "Duplicate my last invoice for Greenfield Café",
    );

    expect(request?.sourceInvoice?.invoiceNumber).toBe("SI-2866");
    expect(request?.draft).toMatchObject({
      customerName: "Greenfield Café",
      customerEmail: "accounts@greenfieldcafe.co.uk",
      billingAddressLine1: "27 Fossgate",
      billingCity: "York",
      billingPostcode: "YO1 9TA",
      duplicatedFromInvoiceNumber: "SI-2866",
    });
    expect(request?.draft.lineItems).toHaveLength(greenfieldLastInvoice.lineItems.length);
    expect(request?.draft.lineItems[0]).toEqual({
      description: "Butter croissants",
      quantity: "48",
      unitPrice: "2.75",
    });
  });

  it("keeps the copied subtotal equal to the original invoice", () => {
    const request = parseDuplicateLastInvoicePrompt(
      "Duplicate my last invoice for Greenfield Café",
    );
    const originalTotal = greenfieldLastInvoice.lineItems.reduce(
      (total, item) => total + Math.round(item.quantity * item.unitPrice * 100),
      0,
    ) / 100;

    expect(originalTotal).toBe(367.4);
    expect(getNewInvoiceSubtotal(request!.draft)).toBe(367.4);
    expect(getNewInvoiceDraftLineItemLines(request!.draft)).toContain("Subtotal £367.40");
  });

  it("matches other phrasings and an unaccented customer name", () => {
    for (const prompt of [
      "Copy the last invoice I sent to Greenfield Cafe",
      "Create an invoice for Greenfield Café, same as last time",
      "Repeat the previous invoice for greenfield café",
    ]) {
      expect(parseDuplicateLastInvoicePrompt(prompt)?.sourceInvoice?.invoiceNumber).toBe(
        "SI-2866",
      );
    }
  });

  it("leaves normal create-invoice prompts alone", () => {
    expect(
      parseDuplicateLastInvoicePrompt(
        "Create an invoice for Greenfield Café for 24 croissants and 12 sourdough loaves",
      ),
    ).toBeNull();
  });

  it("opens an invoice with just the name when there is no earlier invoice", () => {
    const request = parseDuplicateLastInvoicePrompt("Duplicate my last invoice for Harbour Deli");

    expect(request?.sourceInvoice).toBeNull();
    expect(request?.draft.customerName).toBe("Harbour Deli");
    expect(buildDuplicateInvoiceAssistantContent(request!)).toContain(
      "couldn't find an earlier invoice for Harbour Deli",
    );
  });

  it("summarises what was copied in the Copilot reply", () => {
    const request = parseDuplicateLastInvoicePrompt(
      "Duplicate my last invoice for Greenfield Café",
    );
    const content = buildDuplicateInvoiceAssistantContent(request!);

    expect(content).toContain("SI-2866");
    expect(content).toContain("5 line items");
    expect(content).toContain("£367.40");
    expect(content).toContain("14-day terms");
  });
});

describe("buildCreateInvoiceAssistantContent", () => {
  it("calls out customer name as required on a blank invoice", () => {
    const content = buildCreateInvoiceAssistantContent(emptyNewInvoiceDraft());

    expect(content).toContain("blank invoice");
    expect(content).toContain("Customer name is required");
    expect(content).toContain("address");
    expect(content).toContain("selling");
    expect(content).toContain("due date");
    expect(content).not.toContain("•");
  });

  it("confirms prefilled details and lists only what is still missing", () => {
    const draft = parseCreateInvoicePrompt(
      "Create an invoice for Greenfield Café for 24 croissants due 25 Apr 2026",
    );
    const content = buildCreateInvoiceAssistantContent(draft!);

    expect(content).toContain("Greenfield Café");
    expect(content).toContain("Croissants");
    expect(content).toContain("due 25 Apr 2026");
    expect(content).toContain("Still need");
    expect(content).toContain("address");
    expect(content).not.toContain("Customer name is required");
    expect(content).not.toContain("•");
  });
});
