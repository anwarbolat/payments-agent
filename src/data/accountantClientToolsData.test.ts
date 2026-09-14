import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_CLIENT_TOOLS_GROUPS,
  ACCOUNTANT_CLIENT_TOOL_ROUTES,
  getAccountantClientLandingPath,
  getAccountantClientPanelGroups,
  getAccountantClientToolLabel,
} from "./accountantClientToolsData";
import { GLOBAL_NAVIGATION_V2_CLIENT_ACCOUNT_ACTIONS } from "./globalNavigation";

describe("accountant client tools data", () => {
  it("lists accountant tools beneath account actions for selected clients", () => {
    const groups = getAccountantClientPanelGroups(GLOBAL_NAVIGATION_V2_CLIENT_ACCOUNT_ACTIONS);
    const labels = groups.flatMap((group) => group.items.map((item) => item.label));

    expect(groups.at(-1)?.label).toBe("Accountant tools");
    expect(labels).toEqual([
      // A selected client's books use the New Product IA.
      "Sales",
      "Purchases",
      "Contacts",
      "Products & services",
      "Banking",
      "Reporting",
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

  it("opens a client on Banking when their left-hand nav includes it", () => {
    expect(getAccountantClientLandingPath("rose-rye-bakery")).toBe("/bank/transactions");
    expect(getAccountantClientLandingPath("northbridge-design")).toBe("/bank/transactions");
  });
});
