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
  IconCircleCheck,
  IconClipboardList,
  IconClock,
  IconCoinPound,
  IconFileText,
  IconFolder,
  IconHome2,
  IconIdBadge2,
  IconLeaf,
  IconLink,
  IconPackage,
  IconPigMoney,
  IconPlugConnected,
  IconReceipt,
  IconReceiptTax,
  IconRss,
  IconSettings2,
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

/**
 * PROTOTYPE ONLY — the product experiences this playground can be switched
 * between from the persona toggle. Not part of the product UI.
 */
export const PROTOTYPE_PERSONAS = ["sage-for-accountants", "sole-trader", "new-product"] as const;
export type PrototypePersona = (typeof PROTOTYPE_PERSONAS)[number];

export const DEFAULT_PROTOTYPE_PERSONA: PrototypePersona = "sage-for-accountants";

export function isPrototypePersona(value: unknown): value is PrototypePersona {
  return PROTOTYPE_PERSONAS.includes(value as PrototypePersona);
}

/** Everything a persona sets when it is chosen from the toggle. */
export type PrototypePersonaPreset = {
  id: PrototypePersona;
  label: string;
  mode: NavigationMode;
  audience: NavigationAudience;
  /** V2 rail app the persona opens in. */
  selectedAppId: string;
  /** Accountant personas open straight into a client. */
  selectedClientId: string | null;
  /** Page the persona lands on. */
  landingPath: string;
};

export const PROTOTYPE_PERSONA_PRESETS: Record<PrototypePersona, PrototypePersonaPreset> = {
  "sage-for-accountants": {
    id: "sage-for-accountants",
    label: "Accountant - Sage for Accountants",
    mode: "global-v2",
    audience: "accountant",
    selectedAppId: "client-management",
    selectedClientId: null,
    landingPath: "/clients",
  },
  "sole-trader": {
    id: "sole-trader",
    label: "Biz owner - Sole Trader",
    mode: "global-v2",
    audience: "business-owner",
    selectedAppId: "accounting",
    selectedClientId: null,
    landingPath: "/bank/transactions",
  },
  "new-product": {
    id: "new-product",
    label: "Biz owner - Accounting Transformation",
    mode: "global-v2",
    audience: "business-owner",
    selectedAppId: "accounting",
    selectedClientId: null,
    landingPath: "/bank/transactions",
  },
};

export const PROTOTYPE_PERSONA_OPTIONS: PrototypePersonaPreset[] =
  PROTOTYPE_PERSONAS.map((persona) => PROTOTYPE_PERSONA_PRESETS[persona]);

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
      landingPath: "/clients",
    },
    ACCOUNTING_APP_V2,
    PAYROLL_APP_V2,
    HR_APP_V2,
    {
      id: "carbon-accounting",
      label: "Carbon Accounting",
      railLabel: "Carbon",
      icon: IconLeaf,
      placeholderMessage: "Carbon Accounting is outside this prototype.",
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
        id: "business-feed-full",
        label: "Business Feed",
        path: "/feed",
        icon: IconClipboardList,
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

/**
 * Sole Trader persona IA — the navigation from the `sole-trader-updates`
 * branch, rebuilt as V2 panel groups (that branch grouped it with dividers,
 * which is what an unlabelled group renders as here).
 */
const SOLE_TRADER_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "sole-trader-main",
    items: [
      {
        id: "transactions",
        label: "Transactions",
        path: "/bank/transactions",
        icon: IconArrowsLeftRight,
      },
    ],
  },
  {
    id: "sole-trader-sales",
    items: [
      { id: "payment-links", label: "Payment links", path: "/payment-links", icon: IconLink },
      { id: "sales-invoices", label: "Invoices", path: "/invoices", icon: IconFileText },
      { id: "sales-customers", label: "Customers", path: "/customers", icon: IconUsers },
    ],
  },
  {
    id: "sole-trader-reporting",
    items: [
      { id: "reporting", label: "Reports", path: "/reports", icon: IconChartBar },
      { id: "income-tax", label: "Income tax", path: "/tax/income-tax", icon: IconReceiptTax },
    ],
  },
  {
    id: "sole-trader-account",
    items: [{ id: "settings", label: "Settings", path: "/settings", icon: IconSettings2 }],
  },
];

/**
 * New Product persona IA — a flat top-level structure. Each item points at the
 * closest existing prototype page, so Banking opens Transactions.
 */
const NEW_PRODUCT_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "new-product",
    items: [
      { id: "sales", label: "Sales", path: "/invoices", icon: IconFileText },
      { id: "purchases", label: "Purchases", path: "/bills", icon: IconReceipt },
      { id: "contacts", label: "Contacts", path: "/customers", icon: IconAddressBook },
      {
        id: "products-and-services",
        label: "Products & services",
        path: "/products-and-services",
        icon: IconPackage,
      },
      { id: "banking", label: "Banking", path: "/bank/transactions", icon: IconBuildingBank },
      { id: "reporting", label: "Reporting", path: "/reports", icon: IconChartBar },
      { id: "taxes", label: "Taxes", path: "/tax", icon: IconReceiptTax },
    ],
  },
];

/**
 * Panels a persona swaps in for the Accounting rail app. Sage for Accountants
 * is absent because it uses the standard accounting IA.
 */
const PROTOTYPE_PERSONA_PANELS: Partial<Record<PrototypePersona, GlobalNavigationGroup[]>> = {
  "sole-trader": SOLE_TRADER_GROUPS_V2,
  "new-product": NEW_PRODUCT_GROUPS_V2,
};

/** Rail apps a persona replaces — a sole trader has no Payroll or HR. */
const PROTOTYPE_PERSONA_APPS: Partial<Record<PrototypePersona, GlobalNavigationApp[]>> = {
  "sole-trader": [HOME_APP, ACCOUNTING_APP_V2],
};

/** V2 rail apps for an audience, narrowed by the prototype persona. */
export function getGlobalNavigationV2Apps(
  audience: NavigationAudience,
  persona: PrototypePersona = DEFAULT_PROTOTYPE_PERSONA,
): GlobalNavigationApp[] {
  return PROTOTYPE_PERSONA_APPS[persona] ?? GLOBAL_NAVIGATION_V2_APPS[audience];
}

/**
 * Account actions shown when an Accountant V2 client is selected in Clients.
 * Most clients' books use the New Product IA; some use the sole trader one.
 */
export const GLOBAL_NAVIGATION_V2_CLIENT_ACCOUNT_ACTIONS = NEW_PRODUCT_GROUPS_V2;

export function getClientAccountActions(
  navigation: "new-product" | "sole-trader",
): GlobalNavigationGroup[] {
  const groups = navigation === "sole-trader" ? SOLE_TRADER_GROUPS_V2 : NEW_PRODUCT_GROUPS_V2;
  // Settings lives in the org menu — not in a client's account-actions panel.
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.id !== "settings"),
    }))
    .filter((group) => group.items.length > 0);
}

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
  persona: PrototypePersona = DEFAULT_PROTOTYPE_PERSONA,
): GlobalNavigationGroup[] | undefined {
  if (appId === "accounting") {
    const personaGroups = PROTOTYPE_PERSONA_PANELS[persona];
    if (personaGroups) return personaGroups;
  }

  return GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE[audience][appId];
}

/** First navigable destination for a V2 rail app (skips card-only items like Setup guide). */
export function getAppLandingPath(
  appId: string,
  audience: NavigationAudience = DEFAULT_NAVIGATION_AUDIENCE,
  persona: PrototypePersona = DEFAULT_PROTOTYPE_PERSONA,
): string | undefined {
  const apps = getGlobalNavigationV2Apps(audience, persona);
  const app = apps.find((entry) => entry.id === appId);
  if (app?.landingPath) return app.landingPath;

  const groups = getGlobalNavigationV2Panels(audience, appId, persona);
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
  // Persona items go last so they only name pages the standard IA does not cover.
  const personaItems = Object.values(PROTOTYPE_PERSONA_PANELS).flatMap((groups) =>
    (groups ?? []).flatMap((group) => group.items),
  );
  const seen = new Set<string>();
  return [...v1Items, ...v2Items, ...personaItems].filter((item) => {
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
  persona: PrototypePersona = DEFAULT_PROTOTYPE_PERSONA,
): string | undefined {
  if (pathname === "/" || pathname === "") return "home";
  if (audience === "accountant" && pathMatchesPrefix(pathname, "/clients")) {
    return "client-management";
  }

  const panels = GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE[audience];
  const ranked: { appId: string; score: number }[] = [];

  for (const appId of Object.keys(panels)) {
    const groups = getGlobalNavigationV2Panels(audience, appId, persona) ?? [];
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
  persona = DEFAULT_PROTOTYPE_PERSONA,
}: {
  pathname: string;
  selectedAppId?: string | null;
  audience: NavigationAudience;
  persona?: PrototypePersona;
}): string {
  const apps = getGlobalNavigationV2Apps(audience, persona);
  const stored = apps.find((app) => app.id === selectedAppId);
  if (stored) return stored.id;

  const routeAppId = getAppIdForPath(pathname, audience, persona);
  const routeApp = apps.find((app) => app.id === routeAppId);
  if (routeApp) return routeApp.id;

  return apps[0]?.id ?? DEFAULT_GLOBAL_NAVIGATION_APP_ID;
}
