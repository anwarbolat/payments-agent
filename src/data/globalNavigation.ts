import type { Icon } from "@tabler/icons-react";
import {
  IconAddressBook,
  IconArrowsLeftRight,
  IconBook,
  IconBriefcase,
  IconBuilding,
  IconBuildingBank,
  IconBuildingStore,
  IconCalculator,
  IconCalendarEvent,
  IconCashBanknote,
  IconChartBar,
  IconChartLine,
  IconCircleCheck,
  IconClipboardList,
  IconClock,
  IconCoinPound,
  IconFileInvoice,
  IconFileText,
  IconFolder,
  IconHome2,
  IconIdBadge2,
  IconLeaf,
  IconPigMoney,
  IconPlugConnected,
  IconReceipt,
  IconReceiptTax,
  IconRss,
  IconScan,
  IconSparkles,
  IconStar,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";

export const NAVIGATION_MODES = ["ai-accounting", "global", "global-v2"] as const;
export type NavigationMode = (typeof NAVIGATION_MODES)[number];
export type NavigationAudience = "business-owner" | "accountant";

export function isNavigationMode(value: unknown): value is NavigationMode {
  return NAVIGATION_MODES.includes(value as NavigationMode);
}

export function isGlobalNavigationMode(mode: NavigationMode) {
  return mode === "global" || mode === "global-v2";
}

export type GlobalNavigationApp = {
  id: string;
  label: string;
  icon: Icon;
  /** Compact rail caption used by Global Navigation V2. Falls back to `label`. */
  railLabel?: string;
  /** When set, choosing this V2 rail icon also opens this route. */
  landingPath?: string;
  /**
   * Shown in the V2 secondary panel when the area has no IA in this prototype.
   * PROTOTYPE: replace with the real app navigation when it is defined.
   */
  placeholderMessage?: string;
};

export type GlobalNavigationItem = {
  id: string;
  label: string;
  path: string;
  icon: Icon;
  end?: boolean;
  /** Render as a setup card instead of a standard nav row (Global Navigation V2). */
  presentation?: "card";
  /** Extra prefixes that should count as this destination (e.g. /bank for Bank accounts). */
  matchPrefixes?: string[];
};

export type GlobalNavigationGroup = {
  id: string;
  label?: string;
  items: GlobalNavigationItem[];
};

export const DEFAULT_NAVIGATION_MODE: NavigationMode = "global-v2";
export const DEFAULT_NAVIGATION_AUDIENCE: NavigationAudience = "business-owner";

export const GLOBAL_NAVIGATION_CURRENT_APP = {
  id: "accounting",
  label: "Accounting",
  icon: IconBook,
} as const;

export const GLOBAL_NAVIGATION_APPS: Record<NavigationAudience, GlobalNavigationApp[]> = {
  "business-owner": [
    GLOBAL_NAVIGATION_CURRENT_APP,
    { id: "payroll", label: "Payroll", icon: IconCashBanknote },
    { id: "hr", label: "HR", icon: IconAddressBook },
  ],
  accountant: [
    { id: "client-management", label: "Client management", icon: IconUsers },
    GLOBAL_NAVIGATION_CURRENT_APP,
    { id: "payroll", label: "Payroll", icon: IconCashBanknote },
    { id: "hr", label: "HR", icon: IconAddressBook },
    { id: "autoentry", label: "AutoEntry", icon: IconReceipt },
    { id: "goproposal", label: "GoProposal", icon: IconFileText },
    { id: "carbon-accounting", label: "Carbon Accounting", icon: IconBuilding },
    { id: "futrli", label: "Futrli", icon: IconChartBar },
  ],
};

/**
 * Global Navigation vision for Helix. Parent labels and their child links are
 * always visible together, so the two-level hierarchy remains deliberately flat.
 */
export const GLOBAL_NAVIGATION_GROUPS: GlobalNavigationGroup[] = [
  {
    id: "overview",
    items: [
      {
        id: "business-feed",
        label: "Feed",
        path: "/",
        icon: IconRss,
        end: true,
      },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      { id: "sales-invoices", label: "Invoices", path: "/invoices", icon: IconFileText },
      { id: "sales-customers", label: "Customers", path: "/customers", icon: IconUsers },
    ],
  },
  {
    id: "purchases",
    label: "Purchases",
    items: [
      { id: "purchase-invoices", label: "Invoices", path: "/bills", icon: IconReceipt },
      {
        id: "purchase-suppliers",
        label: "Suppliers",
        path: "/suppliers",
        icon: IconBuildingStore,
      },
    ],
  },
  {
    id: "banking",
    label: "Banking",
    items: [
      {
        id: "accounts",
        label: "Accounts",
        path: "/bank/accounts",
        icon: IconBuildingBank,
      },
      {
        id: "transactions",
        label: "Transactions",
        path: "/bank/transactions",
        icon: IconArrowsLeftRight,
      },
    ],
  },
  {
    id: "taxes",
    label: "Taxes",
    items: [
      {
        id: "income-tax",
        label: "Income tax",
        path: "/tax/income-tax",
        icon: IconReceiptTax,
      },
      { id: "vat", label: "VAT", path: "/vat", icon: IconReceiptTax },
    ],
  },
];

export const DEFAULT_GLOBAL_NAVIGATION_APP_ID = "home";

const HOME_APP: GlobalNavigationApp = {
  id: "home",
  label: "Home",
  icon: IconHome2,
  landingPath: "/",
};

const ACCOUNTING_APP_V2: GlobalNavigationApp = {
  id: "accounting",
  label: "Accounting",
  railLabel: "Accounts",
  icon: IconCalculator,
};

const PAYROLL_APP_V2: GlobalNavigationApp = {
  id: "payroll",
  label: "Payroll",
  icon: IconCoinPound,
};

const HR_APP_V2: GlobalNavigationApp = {
  id: "hr",
  label: "HR",
  icon: IconIdBadge2,
};

/** Global Navigation V2 — icon rail apps and the secondary-panel IA they open. */
export const GLOBAL_NAVIGATION_V2_APPS: Record<NavigationAudience, GlobalNavigationApp[]> = {
  "business-owner": [HOME_APP, ACCOUNTING_APP_V2, PAYROLL_APP_V2, HR_APP_V2],
  accountant: [
    HOME_APP,
    {
      id: "client-management",
      label: "Client management",
      railLabel: "Clients",
      icon: IconBriefcase,
    },
    ACCOUNTING_APP_V2,
    PAYROLL_APP_V2,
    HR_APP_V2,
    {
      id: "autoentry",
      label: "AutoEntry",
      icon: IconScan,
      placeholderMessage: "AutoEntry is outside this prototype.",
    },
    {
      id: "goproposal",
      label: "GoProposal",
      icon: IconFileInvoice,
      placeholderMessage: "GoProposal is outside this prototype.",
    },
    {
      id: "carbon-accounting",
      label: "Carbon Accounting",
      railLabel: "Carbon",
      icon: IconLeaf,
      placeholderMessage: "Carbon Accounting is outside this prototype.",
    },
    {
      id: "futrli",
      label: "Futrli",
      icon: IconChartLine,
      placeholderMessage: "Futrli is outside this prototype.",
    },
  ],
};

const HOME_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "home",
    items: [
      {
        id: "setup-guide",
        label: "Setup guide",
        path: "/setup-guide",
        icon: IconCircleCheck,
        end: true,
        presentation: "card",
      },
      {
        id: "business-feed",
        label: "Feed",
        path: "/",
        icon: IconRss,
        end: true,
      },
      {
        id: "activity",
        label: "Activity",
        path: "/activity",
        icon: IconClock,
      },
      {
        id: "agents",
        label: "Agents",
        path: "/agents",
        icon: IconSparkles,
      },
      {
        id: "connectors",
        label: "Connectors",
        path: "/connectors",
        icon: IconPlugConnected,
      },
    ],
  },
];

/** Accountant V2 Home — same destinations as client Home except Setup guide. */
const HOME_GROUPS_V2_ACCOUNTANT: GlobalNavigationGroup[] = [
  {
    id: "home",
    items: [
      {
        id: "business-feed",
        label: "Feed",
        path: "/",
        icon: IconRss,
        end: true,
      },
      {
        id: "activity",
        label: "Activity",
        path: "/activity",
        icon: IconClock,
      },
      {
        id: "agents",
        label: "Agents",
        path: "/agents",
        icon: IconSparkles,
      },
      {
        id: "connectors",
        label: "Connectors",
        path: "/connectors",
        icon: IconPlugConnected,
      },
    ],
  },
];

const ACCOUNTING_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "sales",
    label: "Sales",
    items: [
      { id: "sales-invoices", label: "Invoices", path: "/invoices", icon: IconFileText },
      { id: "sales-customers", label: "Customers", path: "/customers", icon: IconUsers },
    ],
  },
  {
    id: "expenses",
    label: "Expenses",
    items: [
      { id: "expenses", label: "Expenses", path: "/expenses", icon: IconReceipt },
      { id: "bills", label: "Bills", path: "/bills", icon: IconClipboardList },
      { id: "suppliers", label: "Suppliers", path: "/suppliers", icon: IconBuildingStore },
    ],
  },
  {
    id: "banking",
    label: "Banking",
    items: [
      {
        id: "accounts",
        label: "Accounts",
        path: "/bank/accounts",
        icon: IconBuildingBank,
      },
      {
        id: "transactions",
        label: "Transactions",
        path: "/bank/transactions",
        icon: IconArrowsLeftRight,
      },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    items: [{ id: "reporting", label: "Reporting", path: "/reports", icon: IconChartBar }],
  },
  {
    id: "taxes",
    label: "Taxes",
    items: [
      { id: "vat", label: "VAT", path: "/vat", icon: IconReceiptTax },
      { id: "income-tax", label: "Income tax", path: "/tax/income-tax", icon: IconReceiptTax },
      { id: "cis", label: "CIS", path: "/tax/cis", icon: IconReceiptTax },
    ],
  },
];

const PAYROLL_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "pay",
    label: "Pay",
    items: [
      { id: "pay-runs", label: "Pay runs", path: "/pay-runs", icon: IconCashBanknote },
      { id: "payslips", label: "Payslips", path: "/payslips", icon: IconFileText },
    ],
  },
  {
    id: "pensions",
    label: "Pensions",
    items: [{ id: "pensions", label: "Pensions", path: "/pensions", icon: IconPigMoney }],
  },
  {
    id: "payroll-compliance",
    label: "Compliance",
    items: [
      { id: "paye", label: "PAYE", path: "/paye", icon: IconReceiptTax },
      { id: "payroll-reports", label: "Payroll reports", path: "/payroll/reports", icon: IconChartBar },
    ],
  },
];

const HR_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "people",
    label: "People",
    items: [{ id: "employees", label: "Employees", path: "/employees", icon: IconAddressBook }],
  },
  {
    id: "time",
    label: "Time",
    items: [
      { id: "time-off", label: "Time off", path: "/leave", icon: IconCalendarEvent },
      { id: "timesheets", label: "Timesheets", path: "/timesheets", icon: IconClock },
    ],
  },
  {
    id: "talent",
    label: "Talent",
    items: [
      { id: "recruitment", label: "Recruitment", path: "/recruitment", icon: IconUserPlus },
      { id: "performance", label: "Performance", path: "/performance", icon: IconStar },
    ],
  },
  {
    id: "workplace",
    label: "Workplace",
    items: [{ id: "hr-documents", label: "Documents", path: "/hr/documents", icon: IconFolder }],
  },
];

/** Account actions shown when an Accountant V2 client is selected in Clients. */
export const GLOBAL_NAVIGATION_V2_CLIENT_ACCOUNT_ACTIONS = ACCOUNTING_GROUPS_V2;

export const GLOBAL_NAVIGATION_V2_PANELS: Record<string, GlobalNavigationGroup[]> = {
  home: HOME_GROUPS_V2,
  accounting: ACCOUNTING_GROUPS_V2,
  payroll: PAYROLL_GROUPS_V2,
  hr: HR_GROUPS_V2,
};

export const GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE: Record<
  NavigationAudience,
  Record<string, GlobalNavigationGroup[]>
> = {
  "business-owner": GLOBAL_NAVIGATION_V2_PANELS,
  accountant: {
    home: HOME_GROUPS_V2_ACCOUNTANT,
    accounting: ACCOUNTING_GROUPS_V2,
    payroll: PAYROLL_GROUPS_V2,
    hr: HR_GROUPS_V2,
  },
};

export function isAccountantGlobalV2Home({
  mode,
  audience,
}: {
  mode: NavigationMode;
  audience: NavigationAudience;
}) {
  return mode === "global-v2" && audience === "accountant";
}

export function getGlobalNavigationV2Panels(
  audience: NavigationAudience,
  appId: string,
): GlobalNavigationGroup[] | undefined {
  return GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE[audience][appId];
}

/** First navigable destination for a V2 rail app (skips card-only items like Setup guide). */
export function getAppLandingPath(
  appId: string,
  audience: NavigationAudience = DEFAULT_NAVIGATION_AUDIENCE,
): string | undefined {
  const groups = getGlobalNavigationV2Panels(audience, appId);
  if (!groups) return undefined;

  for (const group of groups) {
    for (const item of group.items) {
      if (item.presentation === "card") continue;
      return item.path;
    }
  }

  return undefined;
}

export function getGlobalNavigationItems(): GlobalNavigationItem[] {
  const v1Items = GLOBAL_NAVIGATION_GROUPS.flatMap((group) => group.items);
  const v2Items = Object.values(GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE).flatMap((panels) =>
    Object.values(panels).flatMap((groups) => groups.flatMap((group) => group.items)),
  );
  const seen = new Set<string>();
  return [...v1Items, ...v2Items].filter((item) => {
    if (seen.has(item.path)) return false;
    seen.add(item.path);
    return true;
  });
}

function pathMatchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function itemMatchesPath(pathname: string, item: GlobalNavigationItem) {
  if (item.end) return pathname === item.path || pathname === "";
  if (pathMatchesPrefix(pathname, item.path)) return true;
  return Boolean(item.matchPrefixes?.some((prefix) => pathMatchesPrefix(pathname, prefix)));
}

export function getAppIdForPath(
  pathname: string,
  audience: NavigationAudience = DEFAULT_NAVIGATION_AUDIENCE,
): string | undefined {
  if (pathname === "/" || pathname === "") return "home";

  const panels = GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE[audience];
  const ranked: { appId: string; score: number }[] = [];

  for (const [appId, groups] of Object.entries(panels)) {
    for (const group of groups) {
      for (const item of group.items) {
        if (!itemMatchesPath(pathname, item)) continue;
        const score = item.end ? 1 : item.path.length;
        ranked.push({ appId, score });
      }
    }
  }

  if (ranked.length === 0) return undefined;
  return ranked.sort((first, second) => second.score - first.score)[0]?.appId;
}

export function resolveActiveGlobalAppId({
  pathname,
  selectedAppId,
  audience,
}: {
  pathname: string;
  selectedAppId?: string | null;
  audience: NavigationAudience;
}): string {
  const apps = GLOBAL_NAVIGATION_V2_APPS[audience];
  const stored = apps.find((app) => app.id === selectedAppId);
  if (stored) return stored.id;

  const routeAppId = getAppIdForPath(pathname, audience);
  const routeApp = apps.find((app) => app.id === routeAppId);
  if (routeApp) return routeApp.id;

  return apps[0]?.id ?? DEFAULT_GLOBAL_NAVIGATION_APP_ID;
}
