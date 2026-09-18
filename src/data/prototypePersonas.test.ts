import { describe, expect, it } from "vitest";
import {
  DEFAULT_NAVIGATION_AUDIENCE,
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
    expect(PROTOTYPE_PERSONA_PRESETS["sole-trader"].landingPath).toBe("/feed");
    expect(PROTOTYPE_PERSONA_PRESETS["new-product"].landingPath).toBe("/");
  });

  it("starts Sage for Accountants on the practice client list", () => {
    const preset = PROTOTYPE_PERSONA_PRESETS["sage-for-accountants"];
    expect(preset.audience).toBe("accountant");
    expect(preset.selectedAppId).toBe("client-management");
    expect(preset.selectedClientId).toBeNull();
    expect(getAppIdForPath(preset.landingPath, preset.audience, preset.id)).toBe("client-management");
    expect(getAppIdForPath("/", preset.audience, preset.id)).toBe("client-management");
    expect(ACCOUNTANT_CLIENTS.some(({ name }) => name === "Rose & Rye Bakery Ltd")).toBe(true);
  });

  it("previews both other personas as a business owner", () => {
    for (const persona of ["sole-trader", "new-product"] as const) {
      expect(PROTOTYPE_PERSONA_PRESETS[persona].audience).toBe("business-owner");
      expect(PROTOTYPE_PERSONA_PRESETS[persona].selectedClientId).toBeNull();
    }
  });

  it("opens as the Northbridge Design sole-trader business owner by default", () => {
    expect(DEFAULT_PROTOTYPE_PERSONA).toBe("new-product");
    expect(DEFAULT_NAVIGATION_AUDIENCE).toBe("business-owner");
    expect(PROTOTYPE_PERSONA_PRESETS[DEFAULT_PROTOTYPE_PERSONA].audience).toBe("business-owner");
    expect(PROTOTYPE_PERSONA_PRESETS[DEFAULT_PROTOTYPE_PERSONA].label).toBe(
      "Biz owner - Accounting Transformation",
    );
  });

  it("uses the same Accounts IA for the accountant Accounting rail", () => {
    const groups =
      getGlobalNavigationV2Panels("accountant", "accounting", "sage-for-accountants") ?? [];
    const labels = groups.flatMap((group) => group.items.map((item) => item.label));
    expect(labels).toEqual(panelLabels("sage-for-accountants"));
  });

  it("uses the flat Rose & Rye navigation for the new-product persona", () => {
    const labels =
      getGlobalNavigationV2Panels("business-owner", "home", "new-product")?.[0]?.items.map(
        (item) => item.label,
      ) ?? [];
    expect(labels).toEqual([
      "Home",
      "Transactions",
      "Get paid",
      "Customers",
      "Reports",
      "Income tax",
      "Settings",
    ]);
  });

  it("uses the standard business owner Accounts navigation for the accountant persona preview", () => {
    expect(panelLabels("sage-for-accountants")).toEqual([
      "Transactions",
      "Sales",
      "Purchases",
      "Contacts",
      "Items",
      "Reports",
      "Taxes",
    ]);
  });

  it("uses the sole trader Accounts navigation for the Sole Trader persona", () => {
    expect(panelLabels("sole-trader")).toEqual([
      "Business feed",
      "Transactions",
      "Sales",
      "Customers",
      "Reports",
      "Income tax",
    ]);
  });

  it("keeps each persona landing page inside the expected rail app", () => {
    expect(getAppIdForPath("/clients", "accountant", "sage-for-accountants")).toBe("client-management");
    expect(getAppIdForPath(PROTOTYPE_PERSONA_PRESETS["new-product"].landingPath, "business-owner", "new-product")).toBe(
      "home",
    );
    expect(getAppIdForPath("/bank/transactions", "business-owner", "new-product")).toBe("home");
    expect(getAppIdForPath("/invoices", "business-owner", "new-product")).toBe("home");
    // Sole Trader opens the full feed at `/feed`, which is also linked from the Home rail.
    expect(getAppIdForPath("/feed", "business-owner", "sole-trader")).toBe("home");
  });

  it("only swaps the Accounting panel, leaving other rail apps alone", () => {
    const payroll = getGlobalNavigationV2Panels("business-owner", "payroll", "sole-trader");
    expect(payroll?.flatMap((group) => group.items.map((item) => item.label))).toContain("Pay runs");
  });

  it("names the pages that only exist in a persona navigation", () => {
    expect(getPageTitle("/client-feed")).toBe("Business feed");
    expect(getPageTitle("/items/products")).toBe("Products");
    expect(getPageTitle("/items/services")).toBe("Services");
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
