import { describe, expect, it } from "vitest";
import {
  DEFAULT_NAVIGATION_MODE,
  GLOBAL_NAVIGATION_APPS,
  GLOBAL_NAVIGATION_GROUPS,
} from "./globalNavigation";
import { getPageTitle } from "../utils/pageTitle";

describe("global navigation vision data", () => {
  it("keeps AI Accounting Navigation as the default", () => {
    expect(DEFAULT_NAVIGATION_MODE).toBe("ai-accounting");
  });

  it("uses the requested business-owner app set", () => {
    expect(GLOBAL_NAVIGATION_APPS["business-owner"].map((app) => app.label)).toEqual([
      "Accounting",
      "Payroll",
      "HR",
    ]);
  });

  it("uses the requested accountant app set", () => {
    expect(GLOBAL_NAVIGATION_APPS.accountant.map((app) => app.label)).toEqual([
      "Client management",
      "Accounting",
      "Payroll",
      "HR",
      "AutoEntry",
      "GoProposal",
      "Carbon Accounting",
      "Futrli",
    ]);
  });

  it("keeps every second-level Helix destination visible in flat groups", () => {
    const labelledGroups = GLOBAL_NAVIGATION_GROUPS.filter((group) => group.label);

    expect(labelledGroups.map((group) => group.label)).toEqual([
      "Sales",
      "Purchases",
      "Banking",
      "Taxes",
    ]);
    expect(labelledGroups.every((group) => group.items.length === 2)).toBe(true);
  });

  it("resolves titles for the new settings and banking vision routes", () => {
    expect(getPageTitle("/settings/navigation")).toBe("Navigation");
    expect(getPageTitle("/bank-accounts")).toBe("Bank accounts");
    expect(getPageTitle("/transactions")).toBe("Transactions");
  });
});
