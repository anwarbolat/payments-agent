import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_CLIENT_TOOLS_GROUPS,
  ACCOUNTANT_CLIENT_TOOL_ROUTES,
  getAccountantClientLandingPath,
  getAccountantClientPanelGroups,
  getAccountantClientToolLabel,
} from "./accountantClientToolsData";
import {
  getClientAccountActions,
  GLOBAL_NAVIGATION_V2_CLIENT_ACCOUNT_ACTIONS,
} from "./globalNavigation";

describe("accountant client tools data", () => {
  it("lists accountant tools beneath account actions for selected clients", () => {
    const groups = getAccountantClientPanelGroups(GLOBAL_NAVIGATION_V2_CLIENT_ACCOUNT_ACTIONS);
    const labels = groups.flatMap((group) => group.items.map((item) => item.label));

    expect(groups.at(-1)?.label).toBe("Accountant tools");
    expect(labels).toEqual([
      "Business feed",
      "Transactions",
      "Sales",
      "Purchases",
      "Contacts",
      "Items",
      "Reports",
      "Taxes",
      "Close books",
      "Batch transactions",
      "Chart of Accounts",
      "Period review",
      "Accountant Reports",
      "Year end",
    ]);
  });

  it("resolves labels for accountant tool routes", () => {
    expect(getAccountantClientToolLabel(ACCOUNTANT_CLIENT_TOOL_ROUTES.yearEnd)).toBe("Year end");
    expect(getAccountantClientToolLabel("/unknown")).toBeUndefined();
  });

  it("keeps accountant tools in a single labelled group", () => {
    expect(ACCOUNTANT_CLIENT_TOOLS_GROUPS).toHaveLength(1);
    expect(ACCOUNTANT_CLIENT_TOOLS_GROUPS[0]?.items).toHaveLength(6);
  });

  it("opens a client on their first account action", () => {
    expect(getAccountantClientLandingPath("rose-rye-bakery")).toBe("/feed");
    expect(getAccountantClientLandingPath("northbridge-design")).toBe("/feed");
  });

  it("uses sole trader account actions for Northbridge Design", () => {
    const soleTraderLabels = getClientAccountActions("sole-trader").flatMap((group) =>
      group.items.map((item) => item.label),
    );
    expect(soleTraderLabels).toEqual([
      "Business feed",
      "Transactions",
      "Sales",
      "Customers",
      "Reports",
      "Income tax",
    ]);
  });

  it("omits Quotes under Sales for sole trader clients", () => {
    const salesItem = getClientAccountActions("sole-trader")
      .flatMap((group) => group.items)
      .find((item) => item.id === "sales");
    const childLabels = salesItem?.children?.map((child) => child.label) ?? [];
    expect(childLabels).toEqual(["Invoices", "Payments"]);
  });
});
