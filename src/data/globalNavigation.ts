import type { Icon } from "@tabler/icons-react";
import {
  IconAddressBook,
  IconArrowsLeftRight,
  IconBook,
  IconBriefcase,
  IconBuildingBank,
  IconBuildingStore,
  IconCalculator,
  IconCalendarEvent,
  IconCashBanknote,
  IconChartBar,
  IconCircleCheck,
  IconClipboardList,
  IconClock,
  IconCreditCard,
  IconFileText,
  IconFolder,
  IconHeart,
  IconHome2,
  IconIdBadge2,
  IconPackage,
  IconPigMoney,
  IconPlugConnected,
  IconReceipt,
  IconReceiptTax,
  IconRss,
  IconSettings,
  IconSparkles,
  IconStar,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";
import { getAccountantClientNavigation } from "./accountantClientsData";

export const NAVIGATION_MODES = ["ai-accounting", "global", "global-v2"] as const;
export type NavigationMode = (typeof NAVIGATION_MODES)[number];
export type NavigationAudience = "business-owner" | "accountant";

export function isNavigationMode(value: unknown): value is NavigationMode {
  return NAVIGATION_MODES.includes(value as NavigationMode);
}

export function isGlobalNavigationMode(mode: NavigationMode) {
  return mode === "global" || mode === "global-v2";
}

export const NAVIGATION_TAB_APPEARANCES = [
  "icons-and-text",
  "icons-only",
  "text-only",
] as const;
export type NavigationTabAppearance = (typeof NAVIGATION_TAB_APPEARANCES)[number];
export const DEFAULT_NAVIGATION_TAB_APPEARANCE: NavigationTabAppearance = "text-only";

export function isNavigationTabAppearance(value: unknown): value is NavigationTabAppearance {
  return NAVIGATION_TAB_APPEARANCES.includes(value as NavigationTabAppearance);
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
  /** Expands beneath the row when the section is active (e.g. Sales → Invoices). */
  children?: GlobalNavigationItem[];
  /** Expands connected bank accounts beneath Transactions (ai-accounting banking switcher). */
  opensSubmenu?: "bank-accounts";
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

export const DEFAULT_PROTOTYPE_PERSONA: PrototypePersona = "new-product";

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
    landingPath: "/feed",
  },
  "new-product": {
    id: "new-product",
    label: "Biz owner - Accounting Transformation",
    mode: "global-v2",
    audience: "business-owner",
    selectedAppId: "home",
    selectedClientId: null,
    landingPath: "/",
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
  icon: IconCashBanknote,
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
    {
      id: "client-management",
      label: "Client management",
      railLabel: "Clients",
      icon: IconBriefcase,
      landingPath: "/clients",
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
        label: "Overview",
        path: "/",
        icon: IconRss,
        end: true,
      },
      {
        id: "business-feed-full",
        label: "Business feed",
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
    id: "payroll",
    items: [
      { id: "pay-runs", label: "Pay runs", path: "/pay-runs", icon: IconCashBanknote },
      { id: "payslips", label: "Payslips", path: "/payslips", icon: IconFileText },
      { id: "pensions", label: "Pensions", path: "/pensions", icon: IconPigMoney },
      { id: "paye", label: "PAYE", path: "/paye", icon: IconReceiptTax },
      {
        id: "payroll-reports",
        label: "Payroll reports",
        path: "/payroll/reports",
        icon: IconChartBar,
      },
    ],
  },
];

const HR_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "hr",
    items: [
      { id: "employees", label: "Employees", path: "/employees", icon: IconAddressBook },
      { id: "time-off", label: "Time off", path: "/leave", icon: IconCalendarEvent },
      { id: "timesheets", label: "Timesheets", path: "/timesheets", icon: IconClock },
      { id: "recruitment", label: "Recruitment", path: "/recruitment", icon: IconUserPlus },
      { id: "performance", label: "Performance", path: "/performance", icon: IconStar },
      { id: "hr-documents", label: "Documents", path: "/hr/documents", icon: IconFolder },
    ],
  },
];

const TRANSACTIONS_NAV_ITEM_V2: GlobalNavigationItem = {
  id: "transactions",
  label: "Transactions",
  path: "/bank/transactions",
  icon: IconArrowsLeftRight,
  opensSubmenu: "bank-accounts",
};

const SALES_NAV_ITEM_V2: GlobalNavigationItem = {
  id: "sales",
  label: "Sales",
  path: "/invoices",
  icon: IconFileText,
  children: [
    { id: "sales-quotes", label: "Quotes", path: "/quotes", icon: IconFileText },
    { id: "sales-invoices", label: "Invoices", path: "/invoices", icon: IconFileText },
    { id: "sales-payments", label: "Payments", path: "/payments", icon: IconCashBanknote },
  ],
};

/** Sole trader Sales — no Quotes (structure spec). */
const SALES_NAV_ITEM_SOLE_TRADER_V2: GlobalNavigationItem = {
  id: "sales",
  label: "Sales",
  path: "/invoices",
  icon: IconFileText,
  children: [
    { id: "sales-invoices", label: "Invoices", path: "/invoices", icon: IconFileText },
    { id: "sales-payments", label: "Payments", path: "/payments", icon: IconCashBanknote },
  ],
};

const CONTACTS_NAV_ITEM_V2: GlobalNavigationItem = {
  id: "contacts",
  label: "Contacts",
  path: "/customers",
  icon: IconAddressBook,
  children: [
    { id: "contacts-customers", label: "Customers", path: "/customers", icon: IconUsers },
    { id: "contacts-suppliers", label: "Suppliers", path: "/suppliers", icon: IconBuildingStore },
    { id: "contacts-charities", label: "Charities", path: "/contacts/charities", icon: IconHeart },
  ],
};

const TAXES_NAV_ITEM_V2: GlobalNavigationItem = {
  id: "taxes",
  label: "Taxes",
  path: "/tax",
  icon: IconReceiptTax,
  children: [
    { id: "taxes-vat", label: "VAT", path: "/vat", icon: IconReceiptTax },
    { id: "taxes-income-tax", label: "Income tax", path: "/tax/income-tax", icon: IconReceiptTax },
    { id: "taxes-cis", label: "CIS", path: "/tax/cis", icon: IconReceiptTax },
  ],
};

const ITEMS_NAV_ITEM_V2: GlobalNavigationItem = {
  id: "items",
  label: "Items",
  path: "/items/products",
  icon: IconPackage,
  children: [
    { id: "items-products", label: "Products", path: "/items/products", icon: IconPackage },
    { id: "items-services", label: "Services", path: "/items/services", icon: IconClipboardList },
  ],
};

const PURCHASES_NAV_ITEM_V2: GlobalNavigationItem = {
  id: "purchases",
  label: "Purchases",
  path: "/purchases/drafts",
  icon: IconReceipt,
  children: [
    { id: "purchases-drafts", label: "Drafts", path: "/purchases/drafts", icon: IconReceipt },
    { id: "purchases-invoices", label: "Invoices", path: "/bills", icon: IconClipboardList },
    {
      id: "purchases-credit-notes",
      label: "Credit notes",
      path: "/purchases/credit-notes",
      icon: IconFileText,
    },
  ],
};

/** Full business feed (`BusinessFeedFullPage`) — not the Overview at `/`. */
const CLIENT_HOME_FEED_NAV_ITEM: GlobalNavigationItem = {
  id: "client-home-feed",
  label: "Business feed",
  path: "/feed",
  icon: IconRss,
  end: true,
};

/**
 * Sole trader client books (e.g. Northbridge Design) — flat IA from the sole
 * trader structure spec. Toggle states (draft/completed, payment links/invoices)
 * live on the destination pages, not in the nav.
 */
/** Rose & Rye flat nav — single column, no Home / Accounts / Payroll / HR rail. */
const GET_PAID_NAV_ITEM_V2: GlobalNavigationItem = {
  id: "get-paid",
  label: "Get paid",
  path: "/invoices",
  icon: IconCashBanknote,
  children: [
    {
      id: "payment-links",
      label: "Payment links",
      path: "/payments",
      icon: IconCreditCard,
    },
    { id: "get-paid-invoices", label: "Invoices", path: "/invoices", icon: IconFileText },
  ],
};

export const NEW_PRODUCT_FLAT_NAV_GROUPS: GlobalNavigationGroup[] = [
  {
    id: "new-product-flat-nav",
    items: [
      {
        id: "home",
        label: "Home",
        path: "/",
        icon: IconHome2,
        end: true,
      },
      {
        id: "transactions",
        label: "Transactions",
        path: "/bank/transactions",
        icon: IconArrowsLeftRight,
      },
      GET_PAID_NAV_ITEM_V2,
      { id: "customers", label: "Customers", path: "/customers", icon: IconUsers },
      { id: "reports", label: "Reports", path: "/reports", icon: IconChartBar },
      {
        id: "income-tax",
        label: "Income tax",
        path: "/tax/income-tax",
        icon: IconReceiptTax,
      },
      {
        id: "settings",
        label: "Settings",
        path: "/settings",
        icon: IconSettings,
        end: true,
      },
    ],
  },
];

export function isFlatBusinessOwnerNavigation(
  audience: NavigationAudience,
  persona: PrototypePersona,
): boolean {
  return audience === "business-owner" && persona === "new-product";
}

/** Flat client nav — Settings is one page; keep client nav instead of the settings sidebar. */
export function usesFlatSettingsShell(
  audience: NavigationAudience,
  persona: PrototypePersona,
  selectedClientId?: string | null,
): boolean {
  if (isFlatBusinessOwnerNavigation(audience, persona)) return true;
  if (audience === "accountant" && selectedClientId) {
    return getAccountantClientNavigation(selectedClientId) === "sole-trader";
  }
  return false;
}

/**
 * Accountant practice (no client selected) should not stay on account settings —
 * audience can change without a route update (refresh, localStorage, deep links).
 */
export function isAccountantPracticeOnSettingsRoute(
  pathname: string,
  audience: NavigationAudience,
  persona: PrototypePersona,
  selectedClientId?: string | null,
): boolean {
  if (audience !== "accountant") return false;
  if (selectedClientId && usesFlatSettingsShell(audience, persona, selectedClientId)) {
    return false;
  }
  return pathMatchesPrefix(pathname, "/settings");
}

export function getFlatBusinessOwnerNavGroups(
  audience: NavigationAudience,
  persona: PrototypePersona,
): GlobalNavigationGroup[] | undefined {
  if (!isFlatBusinessOwnerNavigation(audience, persona)) return undefined;
  return NEW_PRODUCT_FLAT_NAV_GROUPS;
}

const SOLE_TRADER_CLIENT_ACCOUNT_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "sole-trader-client-accounts",
    items: [
      CLIENT_HOME_FEED_NAV_ITEM,
      {
        id: "transactions",
        label: "Transactions",
        path: "/bank/transactions",
        icon: IconArrowsLeftRight,
      },
      SALES_NAV_ITEM_SOLE_TRADER_V2,
      { id: "customers", label: "Customers", path: "/customers", icon: IconUsers },
      { id: "reports", label: "Reports", path: "/reports", icon: IconChartBar },
      {
        id: "income-tax",
        label: "Income tax",
        path: "/tax/income-tax",
        icon: IconReceiptTax,
      },
    ],
  },
];

/** Business owner Accounts rail — flat IA for personas and the practice Accounting app. */
const BUSINESS_OWNER_ACCOUNTS_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "business-owner-accounts",
    items: [
      TRANSACTIONS_NAV_ITEM_V2,
      SALES_NAV_ITEM_V2,
      PURCHASES_NAV_ITEM_V2,
      CONTACTS_NAV_ITEM_V2,
      ITEMS_NAV_ITEM_V2,
      { id: "reports", label: "Reports", path: "/reports", icon: IconChartBar },
      TAXES_NAV_ITEM_V2,
    ],
  },
];

/** Rail apps a persona replaces — a sole trader has no Payroll or HR. */
const PROTOTYPE_PERSONA_APPS: Partial<Record<PrototypePersona, GlobalNavigationApp[]>> = {
  "sole-trader": [HOME_APP, ACCOUNTING_APP_V2],
};

/** V2 rail apps for an audience, narrowed by the prototype persona. */
export function getGlobalNavigationV2Apps(
  audience: NavigationAudience,
  persona: PrototypePersona = DEFAULT_PROTOTYPE_PERSONA,
): GlobalNavigationApp[] {
  if (isFlatBusinessOwnerNavigation(audience, persona)) {
    return [HOME_APP];
  }

  if (audience === "business-owner") {
    const personaApps = PROTOTYPE_PERSONA_APPS[persona];
    if (personaApps) return personaApps;
  }

  return GLOBAL_NAVIGATION_V2_APPS[audience];
}

const NEW_PRODUCT_CLIENT_ACCOUNT_GROUPS_V2: GlobalNavigationGroup[] = [
  {
    id: "new-product-client-accounts",
    items: [CLIENT_HOME_FEED_NAV_ITEM, ...BUSINESS_OWNER_ACCOUNTS_GROUPS_V2[0]!.items],
  },
];

/**
 * Account actions shown when an Accountant V2 client is selected in Clients.
 * Most clients' books use the New Product IA; some use the sole trader one.
 */
export const GLOBAL_NAVIGATION_V2_CLIENT_ACCOUNT_ACTIONS = NEW_PRODUCT_CLIENT_ACCOUNT_GROUPS_V2;

export function getClientAccountActions(
  navigation: "new-product" | "sole-trader",
): GlobalNavigationGroup[] {
  if (navigation === "sole-trader") {
    return NEW_PRODUCT_FLAT_NAV_GROUPS;
  }

  const groups = NEW_PRODUCT_CLIENT_ACCOUNT_GROUPS_V2;
  // Settings lives in the org menu — not in a new-product client's account-actions panel.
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
  "business-owner": {
    ...GLOBAL_NAVIGATION_V2_PANELS,
    accounting: BUSINESS_OWNER_ACCOUNTS_GROUPS_V2,
  },
  accountant: {
    home: HOME_GROUPS_V2_ACCOUNTANT,
    accounting: BUSINESS_OWNER_ACCOUNTS_GROUPS_V2,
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
  const flatGroups = getFlatBusinessOwnerNavGroups(audience, persona);
  if (flatGroups) return flatGroups;

  if (appId === "accounting" && audience === "business-owner" && persona === "sole-trader") {
    return SOLE_TRADER_CLIENT_ACCOUNT_GROUPS_V2;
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

/** Leaf destinations for route titles — expandable parents defer to their children. */
function globalNavigationRouteItems(items: GlobalNavigationItem[]): GlobalNavigationItem[] {
  return items.flatMap((item) => (item.children?.length ? item.children : [item]));
}

export function getGlobalNavigationItems(): GlobalNavigationItem[] {
  const v1Items = GLOBAL_NAVIGATION_GROUPS.flatMap((group) => group.items);
  const v2Items = Object.values(GLOBAL_NAVIGATION_V2_PANELS_BY_AUDIENCE).flatMap((panels) =>
    Object.values(panels).flatMap((groups) =>
      groups.flatMap((group) => globalNavigationRouteItems(group.items)),
    ),
  );
  const clientAccountItems = [
    ...NEW_PRODUCT_CLIENT_ACCOUNT_GROUPS_V2,
    ...SOLE_TRADER_CLIENT_ACCOUNT_GROUPS_V2,
  ].flatMap((group) => globalNavigationRouteItems(group.items));
  const seen = new Set<string>();
  return [...v1Items, ...v2Items, ...clientAccountItems].filter((item) => {
    if (seen.has(item.path)) return false;
    seen.add(item.path);
    return true;
  });
}

function pathMatchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function itemMatchesPath(pathname: string, item: GlobalNavigationItem) {
  if (item.children?.some((child) => itemMatchesPath(pathname, child))) return true;
  if (item.opensSubmenu === "bank-accounts") {
    if (pathMatchesPrefix(pathname, item.path)) return true;
    // Individual account routes (/bank/barclays-current) sit outside /bank/transactions.
    if (/^\/bank\/[^/]+$/.test(pathname) && pathname !== "/bank/accounts") return true;
  }
  if (item.end) return pathname === item.path || pathname === "";
  if (pathMatchesPrefix(pathname, item.path)) return true;
  return Boolean(item.matchPrefixes?.some((prefix) => pathMatchesPrefix(pathname, prefix)));
}

function flatNavMatchesPath(
  pathname: string,
  audience: NavigationAudience,
  persona: PrototypePersona,
): boolean {
  const flatGroups = getFlatBusinessOwnerNavGroups(audience, persona);
  if (!flatGroups) return false;

  if (pathname === "/setup-guide" || pathname.startsWith("/setup-guide/")) {
    return true;
  }

  for (const group of flatGroups) {
    for (const item of group.items) {
      if (itemMatchesPath(pathname, item)) return true;
      if (item.children?.some((child) => itemMatchesPath(pathname, child))) return true;
    }
  }

  return false;
}

export function getAppIdForPath(
  pathname: string,
  audience: NavigationAudience = DEFAULT_NAVIGATION_AUDIENCE,
  persona: PrototypePersona = DEFAULT_PROTOTYPE_PERSONA,
): string | undefined {
  if (pathname === "/" || pathname === "") {
    return audience === "accountant" ? "client-management" : "home";
  }
  if (audience === "accountant" && pathMatchesPrefix(pathname, "/clients")) {
    return "client-management";
  }

  if (flatNavMatchesPath(pathname, audience, persona)) {
    return "home";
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
