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
    expect(getAccountantClientLandingPath("northbridge-design")).toBe("/");
  });

  it("uses flat sole-trader IA for Northbridge Design account actions", () => {
    const soleTraderLabels = getClientAccountActions("sole-trader").flatMap((group) =>
      group.items.map((item) => item.label),
    );
    expect(soleTraderLabels).toEqual([
      "Home",
      "Transactions",
      "Get paid",
      "Customers",
      "Reports",
      "Income tax",
      "Settings",
    ]);
  });

  it("lists Get paid children for sole trader clients", () => {
    const getPaid = getClientAccountActions("sole-trader")
      .flatMap((group) => group.items)
      .find((item) => item.id === "get-paid");
    const childLabels = getPaid?.children?.map((child) => child.label) ?? [];
    expect(childLabels).toEqual(["Payment links", "Invoices"]);
  });

  it("shows only Period review and Chart of Accounts under accountant tools for sole traders", () => {
    const groups = getAccountantClientPanelGroups(getClientAccountActions("sole-trader"), "sole-trader");
    const toolLabels = groups.at(-1)?.items.map((item) => item.label) ?? [];
    expect(groups.at(-1)?.label).toBe("Accountant tools");
    expect(toolLabels).toEqual(["Period review", "Chart of Accounts"]);
  });
});
