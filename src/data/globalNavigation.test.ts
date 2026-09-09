import { describe, expect, it } from "vitest";
import {
  DEFAULT_NAVIGATION_MODE,
  GLOBAL_NAVIGATION_APPS,
  GLOBAL_NAVIGATION_GROUPS,
  GLOBAL_NAVIGATION_V2_APPS,
  GLOBAL_NAVIGATION_V2_PANELS,
  GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE,
  getAppLandingPath,
  getGlobalNavigationV2Panels,
} from "./globalNavigation";
import { getPageTitle } from "../utils/pageTitle";
import {
  getProductShellUser,
  getProductShellUserAvatarSrc,
  getWorkspaceDisplayName,
} from "./productShellNav";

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
    expect(getWorkspaceDisplayName("business-owner")).toBe("Rose & Rye Bakery Ltd");
  });

  it("keeps Priya as the signed-in accountant across Home, All clients, and client books", () => {
    expect(
      getProductShellUserAvatarSrc("accountant", {
        mode: "global-v2",
        pathname: "/",
      }),
    ).toBe("/avatars/priya.png");
    expect(
      getProductShellUserAvatarSrc("accountant", {
        mode: "global-v2",
        pathname: "/clients",
      }),
    ).toBe("/avatars/priya.png");
    expect(
      getProductShellUserAvatarSrc("accountant", {
        mode: "global-v2",
        pathname: "/invoices",
      }),
    ).toBe("/avatars/priya.png");
    expect(getProductShellUserAvatarSrc("business-owner")).toBe("/avatars/rose-hudson.png");
    expect(
      getProductShellUser({ audience: "accountant", mode: "global-v2", pathname: "/" }).name,
    ).toBe("Priya Sharma");
    expect(
      getProductShellUser({ audience: "accountant", mode: "global-v2", pathname: "/invoices" }).name,
    ).toBe("Priya Sharma");
  });

  it("restores Accountant Home destinations without Setup guide", () => {
    expect(getGlobalNavigationV2Panels("accountant", "home")?.[0]?.items.map((item) => item.label)).toEqual([
      "Feed",
      "Activity",
      "Agents",
      "Connectors",
    ]);
    expect(getGlobalNavigationV2Panels("business-owner", "home")?.[0]?.items.map((item) => item.label)).toEqual([
      "Setup guide",
      "Feed",
      "Activity",
      "Agents",
      "Connectors",
    ]);
    expect(GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE.accountant.accounting).toBe(
      GLOBAL_NAVIGATION_V2_PANELS.accounting,
    );
  });

  it("gives Global Navigation V2 a Home-led rail and grouped area panels", () => {
    expect(GLOBAL_NAVIGATION_V2_APPS["business-owner"].map((app) => app.label)).toEqual([
      "Home",
      "Accounting",
      "Payroll",
      "HR",
    ]);
    expect(GLOBAL_NAVIGATION_V2_PANELS.home[0]?.items.map((item) => item.label)).toEqual([
      "Setup guide",
      "Feed",
      "Activity",
      "Agents",
      "Connectors",
    ]);
    expect(GLOBAL_NAVIGATION_V2_PANELS.payroll.map((group) => group.label)).toEqual([
      "Pay",
      "Pensions",
      "Compliance",
    ]);
  });

  it("resolves the first navigable page for each V2 rail app", () => {
    expect(getAppLandingPath("home")).toBe("/");
    expect(getAppLandingPath("home", "accountant")).toBe("/");
    expect(getAppLandingPath("accounting")).toBe("/invoices");
    expect(getAppLandingPath("payroll")).toBe("/pay-runs");
    expect(getAppLandingPath("hr")).toBe("/employees");
    expect(getAppLandingPath("unknown")).toBeUndefined();
  });

  it("resolves titles for the new settings and banking vision routes", () => {
    expect(getPageTitle("/settings/navigation")).toBe("Navigation");
    expect(getPageTitle("/connectors")).toBe("Connectors");
    expect(getPageTitle("/settings/invoicing")).toBe("Invoicing");
    expect(getPageTitle("/bank/accounts")).toBe("Accounts");
    expect(getPageTitle("/bank/transactions")).toBe("Incoming transactions");
    expect(getPageTitle("/pay-runs")).toBe("Pay runs");
    expect(getPageTitle("/agents")).toBe("Agents");
    expect(getPageTitle("/activity")).toBe("Activity");
  });
});
