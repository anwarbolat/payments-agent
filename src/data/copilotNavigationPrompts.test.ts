import { describe, expect, it } from "vitest";
import { parseOpenAreaPrompt } from "./copilotNavigationPrompts";

describe("parseOpenAreaPrompt", () => {
  it("maps Open phrases to the flat product nav", () => {
    expect(parseOpenAreaPrompt("Open transactions")?.path).toBe("/bank/transactions");
    expect(parseOpenAreaPrompt("Open Get paid")?.title).toBe("Get paid");
    expect(parseOpenAreaPrompt("Open invoices")?.title).toBe("Invoices");
    expect(parseOpenAreaPrompt("Open payment links")?.title).toBe("Payment links");
    expect(parseOpenAreaPrompt("Please open income tax.")?.path).toBe("/tax/income-tax");
  });

  it("treats Go to the same as Open", () => {
    expect(parseOpenAreaPrompt("Go to invoices")?.path).toBe("/invoices");
    expect(parseOpenAreaPrompt("Go to invoices")?.title).toBe("Invoices");
    expect(parseOpenAreaPrompt("Please go to customers.")?.title).toBe("Customers");
    expect(parseOpenAreaPrompt("Go to the workshop")).toBeNull();
  });

  it("accepts optional the/my before the area name", () => {
    expect(parseOpenAreaPrompt("Go to the customers")?.title).toBe("Customers");
    expect(parseOpenAreaPrompt("Please open my invoices")?.path).toBe("/invoices");
    expect(parseOpenAreaPrompt("Please open my invoices")?.title).toBe("Invoices");
  });

  it("navigates from a bare area name", () => {
    expect(parseOpenAreaPrompt("Reports")?.path).toBe("/reports");
    expect(parseOpenAreaPrompt("settings")?.title).toBe("Settings");
    expect(parseOpenAreaPrompt("Get paid")?.path).toBe("/invoices");
    expect(parseOpenAreaPrompt("Payment links")?.path).toBe("/payments");
    expect(parseOpenAreaPrompt("Create a customer")).toBeNull();
  });
});
