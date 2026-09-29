import { describe, expect, it } from "vitest";
import {
  buildCreateInvoiceAssistantContent,
  emptyNewInvoiceDraft,
  getNewInvoiceDraftDisplayRows,
  newInvoiceDraftHasEnteredData,
  parseCreateInvoicePrompt,
} from "./newInvoiceFormData";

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
      itemDescription: "Croissants",
      quantity: "24",
      unitPrice: "2.75",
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

  it("combines multiple line items into the description field", () => {
    const draft = parseCreateInvoicePrompt(
      "Create an invoice for Greenfield Café for 24 croissants and 12 sourdough loaves",
    );

    expect(draft?.customerName).toBe("Greenfield Café");
    expect(draft?.itemDescription).toContain("Croissants");
    expect(draft?.itemDescription).toContain("Sourdough Loaves");
    expect(draft?.quantity).toBe("1");
  });

  it("prefills Canny Cakes when selling a quantity of items", () => {
    const draft = parseCreateInvoicePrompt(
      "create an invoice for canny cakes selling 12 cakes",
    );

    expect(draft).toMatchObject({
      customerName: "Canny Cakes",
      itemDescription: "Cakes",
      quantity: "12",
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
