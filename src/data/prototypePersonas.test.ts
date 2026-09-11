import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROTOTYPE_PERSONA,
  PROTOTYPE_PERSONA_OPTIONS,
  PROTOTYPE_PERSONA_PRESETS,
  getAppIdForPath,
  getGlobalNavigationV2Panels,
  isPrototypePersona,
} from "./globalNavigation";
import { ACCOUNTANT_CLIENTS } from "./accountantClientsData";
import { getPageTitle } from "../utils/pageTitle";

/** Labels shown in the Accounting panel for a persona. */
function panelLabels(persona: Parameters<typeof getGlobalNavigationV2Panels>[2]) {
  const groups = getGlobalNavigationV2Panels("business-owner", "accounting", persona) ?? [];
  return groups.flatMap((group) => group.items.map((item) => item.label));
}

describe("prototype persona toggle", () => {
  it("offers the three product experiences in order", () => {
    expect(PROTOTYPE_PERSONA_OPTIONS.map((option) => option.label)).toEqual([
      "Accountant - Sage for Accountants",
      "Biz owner - Sole Trader",
      "Biz owner - Accounting Transformation",
    ]);
  });

  it("opens every persona with Global Navigation V2", () => {
    for (const option of PROTOTYPE_PERSONA_OPTIONS) {
      expect(option.mode).toBe("global-v2");
    }
    expect(PROTOTYPE_PERSONA_PRESETS["sage-for-accountants"].landingPath).toBe("/clients");
    expect(PROTOTYPE_PERSONA_PRESETS["sole-trader"].landingPath).toBe("/bank/transactions");
    expect(PROTOTYPE_PERSONA_PRESETS["new-product"].landingPath).toBe("/bank/transactions");
  });

  it("starts Sage for Accountants on the practice client list", () => {
    const preset = PROTOTYPE_PERSONA_PRESETS["sage-for-accountants"];
    expect(preset.audience).toBe("accountant");
    expect(preset.selectedAppId).toBe("client-management");
    expect(preset.selectedClientId).toBeNull();
    expect(getAppIdForPath(preset.landingPath, preset.audience, preset.id)).toBe("client-management");
    expect(ACCOUNTANT_CLIENTS.some(({ name }) => name === "Rose & Rye Bakery Ltd")).toBe(true);
  });

  it("previews both other personas as a business owner", () => {
    for (const persona of ["sole-trader", "new-product"] as const) {
      expect(PROTOTYPE_PERSONA_PRESETS[persona].audience).toBe("business-owner");
      expect(PROTOTYPE_PERSONA_PRESETS[persona].selectedClientId).toBeNull();
    }
  });

  it("leaves the standard accounting IA in place for Sage for Accountants", () => {
    expect(DEFAULT_PROTOTYPE_PERSONA).toBe("sage-for-accountants");
    expect(panelLabels("sage-for-accountants")).toEqual([
      "Invoices",
      "Customers",
      "Expenses",
      "Bills",
      "Suppliers",
      "Transactions",
      "Reporting",
      "VAT",
      "Income tax",
      "CIS",
    ]);
  });

  it("uses the sole-trader-updates navigation for the Sole Trader persona", () => {
    expect(panelLabels("sole-trader")).toEqual([
      "Transactions",
      "Payment links",
      "Invoices",
      "Customers",
      "Reports",
      "Income tax",
      "Settings",
    ]);
  });

  it("uses the requested top-level navigation for the New Product persona", () => {
    expect(panelLabels("new-product")).toEqual([
      "Sales",
      "Purchases",
      "Contacts",
      "Products & services",
      "Banking",
      "Reporting",
      "Taxes",
    ]);
  });

  it("keeps each persona landing page inside the expected rail app", () => {
    expect(getAppIdForPath("/clients", "accountant", "sage-for-accountants")).toBe("client-management");
    for (const persona of ["sole-trader", "new-product"] as const) {
      const option = PROTOTYPE_PERSONA_PRESETS[persona];
      expect(getAppIdForPath(option.landingPath, option.audience, option.id)).toBe("accounting");
    }
  });

  it("only swaps the Accounting panel, leaving other rail apps alone", () => {
    const payroll = getGlobalNavigationV2Panels("business-owner", "payroll", "new-product");
    expect(payroll?.flatMap((group) => group.items.map((item) => item.label))).toContain("Pay runs");
  });

  it("names the pages that only exist in a persona navigation", () => {
    expect(getPageTitle("/payment-links")).toBe("Payment links");
    expect(getPageTitle("/products-and-services")).toBe("Products & services");
  });

  it("keeps shared pages named after the standard IA, not a persona label", () => {
    // "Sales" points at /invoices for New Product — the page is still "Invoices".
    expect(getPageTitle("/invoices")).toBe("Invoices");
    expect(getPageTitle("/bank/transactions")).toBe("Transactions");
  });

  it("recognises stored persona values and rejects anything else", () => {
    expect(isPrototypePersona("sole-trader")).toBe(true);
    expect(isPrototypePersona("accountant")).toBe(false);
    expect(isPrototypePersona(undefined)).toBe(false);
  });
});
