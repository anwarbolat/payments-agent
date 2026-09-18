import { describe, expect, it } from "vitest";
import {
  DEFAULT_NAVIGATION_MODE,
  GLOBAL_NAVIGATION_APPS,
  GLOBAL_NAVIGATION_GROUPS,
  GLOBAL_NAVIGATION_V2_APPS,
  GLOBAL_NAVIGATION_V2_PANELS,
  GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE,
  getAppIdForPath,
  getAppLandingPath,
  getClientAccountActions,
  getGlobalNavigationV2Panels,
  isAccountantPracticeOnSettingsRoute,
  usesFlatSettingsShell,
} from "./globalNavigation";
import { getPageTitle } from "../utils/pageTitle";
import { getProductShellUserAvatarSrc, getWorkspaceDisplayName } from "./productShellNav";

describe("global navigation vision data", () => {
  it("keeps AI Accounting Navigation as the default", () => {
    expect(DEFAULT_NAVIGATION_MODE).toBe("global-v2");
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
    expect(labelledGroups.find((group) => group.id === "banking")?.items.map((item) => item.label)).toEqual([
      "Accounts",
      "Transactions",
    ]);
    expect(
      labelledGroups.filter((group) => group.id !== "banking").every((group) => group.items.length === 2),
    ).toBe(true);
  });

  it("uses the practice name only for the Accountant V2 identity", () => {
    expect(getWorkspaceDisplayName("accountant")).toBe("Oak & Co. Accountants");
    expect(getWorkspaceDisplayName("business-owner", "new-product")).toBe("Northbridge Design");
    expect(getWorkspaceDisplayName("business-owner", "sage-for-accountants")).toBe(
      "Rose & Rye Bakery Ltd",
    );
  });

  it("uses the accountant portrait only for the Accountant preview", () => {
    expect(getProductShellUserAvatarSrc("accountant", { mode: "global-v2" })).toBe(
      "/avatars/priya.png",
    );
    expect(getProductShellUserAvatarSrc("business-owner")).toBe("/avatars/rose-hudson.png");
  });

  it("restores Accountant Home destinations without Setup guide", () => {
    expect(getGlobalNavigationV2Panels("accountant", "home")?.[0]?.items.map((item) => item.label)).toEqual([
      "Feed",
      "Activity",
      "Agents",
      "Connectors",
    ]);
    expect(
      getGlobalNavigationV2Panels("business-owner", "home", "sole-trader")?.[0]?.items.map(
        (item) => item.label,
      ),
    ).toEqual([
      "Setup guide",
      "Overview",
      "Business feed",
      "Activity",
      "Agents",
      "Connectors",
    ]);
    expect(
      GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE.accountant.accounting?.flatMap((group) =>
        group.items.map((item) => item.label),
      ),
    ).toEqual([
      "Transactions",
      "Sales",
      "Purchases",
      "Contacts",
      "Items",
      "Reports",
      "Taxes",
    ]);
  });

  it("gives Global Navigation V2 a Home-led rail and grouped area panels", () => {
    expect(GLOBAL_NAVIGATION_V2_APPS["business-owner"].map((app) => app.label)).toEqual([
      "Home",
      "Accounting",
      "Payroll",
      "HR",
    ]);
    expect(GLOBAL_NAVIGATION_V2_APPS.accountant.map((app) => app.railLabel ?? app.label)).toEqual([
      "Clients",
    ]);
    expect(GLOBAL_NAVIGATION_V2_PANELS.home[0]?.items.map((item) => item.label)).toEqual([
      "Setup guide",
      "Overview",
      "Business feed",
      "Activity",
      "Agents",
      "Connectors",
    ]);
    expect(GLOBAL_NAVIGATION_V2_PANELS.payroll).toHaveLength(1);
    expect(GLOBAL_NAVIGATION_V2_PANELS.payroll[0]?.label).toBeUndefined();
    expect(GLOBAL_NAVIGATION_V2_PANELS.payroll[0]?.items.map((item) => item.label)).toEqual([
      "Pay runs",
      "Payslips",
      "Pensions",
      "PAYE",
      "Payroll reports",
    ]);
    expect(GLOBAL_NAVIGATION_V2_PANELS.hr).toHaveLength(1);
    expect(GLOBAL_NAVIGATION_V2_PANELS.hr[0]?.label).toBeUndefined();
    expect(GLOBAL_NAVIGATION_V2_PANELS.hr[0]?.items.map((item) => item.label)).toEqual([
      "Employees",
      "Time off",
      "Timesheets",
      "Recruitment",
      "Performance",
      "Documents",
    ]);
  });

  it("resolves the first navigable page for each V2 rail app", () => {
    expect(getAppLandingPath("home", "business-owner", "sole-trader")).toBe("/");
    expect(getAppLandingPath("home", "accountant", "sage-for-accountants")).toBe("/");
    expect(getAppLandingPath("client-management", "accountant", "sage-for-accountants")).toBe(
      "/clients",
    );
    expect(getAppIdForPath("/clients", "accountant", "sage-for-accountants")).toBe(
      "client-management",
    );
    expect(getAppIdForPath("/clients", "business-owner", "sole-trader")).toBeUndefined();
    expect(getAppLandingPath("accounting", "business-owner", "sole-trader")).toBe("/feed");
    expect(getAppLandingPath("accounting", "business-owner", "sage-for-accountants")).toBe(
      "/bank/transactions",
    );
    expect(getAppLandingPath("payroll", "business-owner", "sole-trader")).toBe("/pay-runs");
    expect(getAppLandingPath("hr", "business-owner", "sole-trader")).toBe("/employees");
    expect(getAppLandingPath("unknown", "business-owner", "sole-trader")).toBeUndefined();
  });

  it("detects accountant practice stuck on settings routes", () => {
    expect(
      isAccountantPracticeOnSettingsRoute("/settings/preferences", "accountant", "sage-for-accountants"),
    ).toBe(true);
    expect(
      isAccountantPracticeOnSettingsRoute("/clients", "accountant", "sage-for-accountants"),
    ).toBe(false);
    expect(
      isAccountantPracticeOnSettingsRoute(
        "/settings",
        "accountant",
        "new-product",
        "northbridge-design",
      ),
    ).toBe(false);
  });

  it("uses flat settings shell for new-product business owner and sole-trader client books", () => {
    expect(usesFlatSettingsShell("business-owner", "new-product")).toBe(true);
    expect(usesFlatSettingsShell("business-owner", "sole-trader")).toBe(false);
    expect(usesFlatSettingsShell("accountant", "new-product", "northbridge-design")).toBe(true);
    expect(usesFlatSettingsShell("accountant", "new-product", "rose-rye-bakery")).toBe(false);
    expect(usesFlatSettingsShell("accountant", "new-product", null)).toBe(false);
  });

  it("omits Settings from new-product client account actions only", () => {
    const newProductLabels = getClientAccountActions("new-product").flatMap((group) =>
      group.items.map((item) => item.label),
    );
    expect(newProductLabels).not.toContain("Settings");

    const soleTraderLabels = getClientAccountActions("sole-trader").flatMap((group) =>
      group.items.map((item) => item.label),
    );
    expect(soleTraderLabels).toContain("Settings");
  });

  it("resolves titles for the new settings and banking vision routes", () => {
    expect(getPageTitle("/clients")).toBe("All clients");
    expect(getPageTitle("/settings/navigation")).toBe("Navigation");
    expect(getPageTitle("/connectors")).toBe("Connectors");
    expect(getPageTitle("/settings/invoicing")).toBe("Invoicing");
    expect(getPageTitle("/bank-accounts")).toBe("Bank accounts");
    expect(getPageTitle("/bank/accounts")).toBe("Accounts");
    expect(getPageTitle("/bank/transactions")).toBe("Transactions");
    expect(getPageTitle("/pay-runs")).toBe("Pay runs");
    expect(getPageTitle("/agents")).toBe("Agents");
    expect(getPageTitle("/activity")).toBe("Activity");
  });
});
