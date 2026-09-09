import { describe, expect, it } from "vitest";
import {
  OVERDUE_CHASE_CUSTOMERS,
  OVERDUE_CHASE_TOTAL,
  getChaseCustomers,
  parseChaseInvoiceIdsFromMessage,
  parseChaseQuickPickAnswers,
  resolveChaseInvoiceIds,
} from "./overdueInvoicesChaseData";

describe("overdue invoices chase data", () => {
  it("sorts customers by amount then days overdue", () => {
    expect(OVERDUE_CHASE_CUSTOMERS.map((customer) => customer.customer)).toEqual([
      "Savory Sweets",
      "Whisk & Whip",
      "The Cookie Jar",
    ]);
    expect(OVERDUE_CHASE_TOTAL).toBe("£675.75");
  });

  it("parses chase quick pick answers", () => {
    const generic = parseChaseQuickPickAnswers(
      "Q: How would you like to chase these customers?\nA: One email covering all overdue invoices\n\nQ: Should I mention anything else in the reminder?\nA: Offer a payment plan if helpful",
    );
    expect(generic.style).toBe("generic");
    expect(generic.extraNote).toMatch(/payment plan/i);

    const personalised = parseChaseQuickPickAnswers(
      "Q: How would you like to chase these customers?\nA: Personalised email for each customer\n\nQ: Should I mention anything else in the reminder?\nA: No — keep it standard",
    );
    expect(personalised.style).toBe("personalised");
    expect(personalised.extraNote).toBeUndefined();
  });

  it("parses chase invoice ids from composer sends", () => {
    expect(parseChaseInvoiceIdsFromMessage("Chase invoice SI-521")).toEqual(["SI-521"]);
    expect(parseChaseInvoiceIdsFromMessage("Chase invoices SI-521, SI-482")).toEqual([
      "SI-521",
      "SI-482",
    ]);
  });

  it("filters chase customers to a selected invoice subset", () => {
    expect(getChaseCustomers(["SI-521", "SI-482"]).map((customer) => customer.invoiceId)).toEqual([
      "SI-521",
      "SI-482",
    ]);
    expect(resolveChaseInvoiceIds("Draft chase emails", ["SI-193"])).toEqual(["SI-193"]);
  });
});
