import type { Icon } from "@tabler/icons-react";
import {
  IconActivity,
  IconAddressBook,
  IconBell,
  IconBuilding,
  IconBuildingBank,
  IconBuildingStore,
  IconBulb,
  IconCalendarEvent,
  IconCashBanknote,
  IconChartBar,
  IconClipboardList,
  IconCreditCard,
  IconDatabase,
  IconFileText,
  IconHierarchy2,
  IconKeyboard,
  IconListCheck,
  IconNavigation,
  IconPercentage,
  IconPigMoney,
  IconReceipt,
  IconReceiptTax,
  IconRobot,
  IconRss,
  IconSettings2,
  IconShieldCheck,
  IconArrowsLeftRight,
  IconTag,
  IconUser,
  IconUsers,
  IconWallet,
} from "@tabler/icons-react";
import {
  type NavigationAudience,
  type NavigationMode,
  type PrototypePersona,
} from "./globalNavigation";
import { findAccountantClient } from "./accountantClientsData";
import { BANK_ACCOUNTS } from "./bankAccountsData";

export type ProductShellNavItem = {
  id: string;
  label: string;
  badge?: number;
  /** Route destination — omit when the item is an action-only control. */
  path?: string;
  /** Tabler icon for standard nav items. */
  icon?: Icon;
  /**
   * When true, clicking opens an in-sidebar submenu instead of navigating immediately.
   * Used for Bank Accounts → connected accounts.
   */
  opensSubmenu?: boolean;
  /** Child destinations rendered as an expandable section beneath this item. */
  children?: ProductShellNavItem[];
};

export type ProductShellBankAccount = {
  id: string;
  name: string;
  /** Unprocessed / unmatched transactions waiting in the feed */
  transactionCount: number;
  path: string;
};

export type ProductShellNavGroup = {
  id: string;
  /** Optional area heading above the group — omit for unlabelled sections (e.g. overview shortcuts). */
  label?: string;
  items: ProductShellNavItem[];
};

/** Org shown in the workspace switcher — matches other playground demos. */
export const PRODUCT_SHELL_ORG = {
  name: "Rose & Rye Bakery Ltd",
} as const;

/** Sole-trader demo client (Northbridge Design) for flat nav and Sole Trader persona. */
export const PRODUCT_SHELL_SOLE_TRADER_DEMO_ORG = {
  name: findAccountantClient("northbridge-design")?.name ?? "Northbridge Design",
} as const;

/** Practice shown in Global Navigation V2 when the Accountant audience is selected. */
export const PRODUCT_SHELL_PRACTICE = {
  name: "Oak & Co. Accountants",
} as const;

function usesSoleTraderDemoWorkspace(
  audience: NavigationAudience,
  persona?: PrototypePersona,
): boolean {
  return (
    audience === "business-owner" &&
    (persona === "new-product" || persona === "sole-trader")
  );
}

/** Workspace name in the V2 identity control — practice for accountants, business otherwise. */
export function getWorkspaceDisplayName(
  audience: NavigationAudience,
  persona?: PrototypePersona,
) {
  if (audience === "accountant") return PRODUCT_SHELL_PRACTICE.name;
  if (usesSoleTraderDemoWorkspace(audience, persona)) {
    return PRODUCT_SHELL_SOLE_TRADER_DEMO_ORG.name;
  }
  return PRODUCT_SHELL_ORG.name;
}

/** Sage mark shown in the workspace switcher trigger. */
export const PRODUCT_SHELL_SAGE_LOGO_SRC = "/sage-icon.png";

export const PRODUCT_SHELL_SETUP = {
  label: "Setup guide",
  nextStep: "Next: Send first invoice",
  /** 0–100 */
  progress: 10,
} as const;

export const PRODUCT_SHELL_USER = {
  initials: "RH",
  name: "Rose Hudson",
  /** Business owner avatar shown in the product header. */
  avatarSrc: "/avatars/rose-hudson.png",
} as const;

/** Signed-in user when viewing as the accountant. */
export const PRODUCT_SHELL_ACCOUNTANT_USER = {
  initials: "PS",
  name: "Priya Sharma",
  avatarSrc: "/avatars/priya.png",
} as const;

/** Header portrait when the Accountant audience is selected in Navigation settings. */
export const PRODUCT_SHELL_ACCOUNTANT_AVATAR_SRC = "/avatars/accountant.png";

export function isViewingAsAccountant({
  mode,
  audience,
}: {
  mode: NavigationMode;
  audience: NavigationAudience;
  pathname?: string;
}) {
  return mode === "global-v2" && audience === "accountant";
}

export function getProductShellUser({
  audience,
  mode,
  pathname,
}: {
  audience: NavigationAudience;
  mode: NavigationMode;
  pathname?: string;
}) {
  if (isViewingAsAccountant({ mode, audience, pathname })) {
    return PRODUCT_SHELL_ACCOUNTANT_USER;
  }
  return PRODUCT_SHELL_USER;
}

/** Signed-in user portrait — Priya in the accountant preview, Rose otherwise. */
export function getProductShellUserAvatarSrc(
  audience: NavigationAudience,
  options?: { mode?: NavigationMode; pathname?: string },
) {
  if (
    options?.mode != null &&
    isViewingAsAccountant({
      mode: options.mode,
      audience,
      pathname: options.pathname,
    })
  ) {
    return PRODUCT_SHELL_ACCOUNTANT_USER.avatarSrc;
  }
  return PRODUCT_SHELL_USER.avatarSrc;
}

export const PRODUCT_SHELL_BUSINESS_FEED = {
  label: "Feed",
  recentTasksHeading: "Recent",
  viewAllChatsLabel: "View all conversations",
  searchTasksPlaceholder: "Search",
  searchTasksAriaLabel: "Search recent",
  noMatchingTasks: "No matches",
} as const;

/** Connected bank accounts shown in the Bank Accounts nav submenu */
export const PRODUCT_SHELL_BANK_ACCOUNTS: ProductShellBankAccount[] = BANK_ACCOUNTS.map(
  (account) => ({
    id: account.id,
    name: account.name,
    transactionCount: account.transactionCount,
    path: account.path,
  }),
);

/**
 * SMB platform navigation inspired by classic QuickBooks Online hubs.
 * Most areas have a group heading; overview shortcuts (inbox, insights, pulse) sit unlabelled.
 */
export const PRODUCT_SHELL_NAV_GROUPS: ProductShellNavGroup[] = [
  {
    id: "overview",
    items: [
      {
        id: "business-feed",
        label: PRODUCT_SHELL_BUSINESS_FEED.label,
        path: "/",
        icon: IconRss,
        badge: 3,
      },
      {
        id: "insights",
        label: "Insights",
        path: "/insights",
        icon: IconBulb,
      },
      {
        id: "pulse",
        label: "Pulse",
        path: "/pulse",
        icon: IconActivity,
      },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      {
        id: "invoices",
        label: "Invoices",
        path: "/invoices",
        icon: IconFileText,
      },
      {
        id: "customers",
        label: "Customers",
        path: "/customers",
        icon: IconUsers,
      },
    ],
  },
  {
    id: "expenses",
    label: "Expenses",
    items: [
      {
        id: "expenses",
        label: "Expenses",
        path: "/expenses",
        icon: IconReceipt,
      },
      {
        id: "bills",
        label: "Bills",
        path: "/bills",
        icon: IconClipboardList,
      },
      {
        id: "suppliers",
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
    id: "payroll",
    label: "Payroll",
    items: [
      {
        id: "pay-runs",
        label: "Pay runs",
        path: "/pay-runs",
        icon: IconCashBanknote,
      },
      {
        id: "leave",
        label: "Leave",
        path: "/leave",
        icon: IconCalendarEvent,
      },
      {
        id: "pensions",
        label: "Pensions",
        path: "/pensions",
        icon: IconPigMoney,
      },
      {
        id: "employees",
        label: "Employees",
        path: "/employees",
        icon: IconAddressBook,
      },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    items: [
      {
        id: "reporting",
        label: "Reporting",
        path: "/reports",
        icon: IconChartBar,
      },
      {
        id: "tax-compliance",
        label: "Taxes",
        path: "/tax",
        icon: IconReceiptTax,
        children: [
          {
            id: "tax-compliance-vat",
            label: "VAT Returns",
            path: "/vat",
          },
          {
            id: "tax-compliance-income-tax",
            label: "Income Tax",
            path: "/tax/income-tax",
          },
          {
            id: "tax-compliance-cis",
            label: "CIS",
            path: "/tax/cis",
          },
        ],
      },
    ],
  },
];

/** Copy for the account & settings navigation (drill-down from the org menu). */
export const PRODUCT_SHELL_SETTINGS = {
  backLabel: "Back to app",
  searchPlaceholder: "Search settings",
  searchAriaLabel: "Search settings",
  noResults: "No matching settings",
} as const;

/**
 * Account & settings navigation. Grouped like the main product nav,
 * with a dedicated Sage Copilot area. Every item routes to /settings/:id.
 *
 * Accounting mirrors the SMB hub IA (Banking → coding → Sales → Expenses):
 * bank feeds, categories & chart, invoicing, bills, and payment methods.
 */
export const PRODUCT_SHELL_SETTINGS_GROUPS: ProductShellNavGroup[] = [
  {
    id: "personal",
    label: "Personal",
    items: [
      { id: "preferences", label: "Preferences", path: "/settings/preferences", icon: IconSettings2 },
      { id: "navigation", label: "Navigation", path: "/settings/navigation", icon: IconNavigation },
      { id: "profile", label: "Profile", path: "/settings/profile", icon: IconUser },
      { id: "notifications", label: "Notifications", path: "/settings/notifications", icon: IconBell },
      {
        id: "security",
        label: "Security & access",
        path: "/settings/security",
        icon: IconShieldCheck,
      },
      { id: "keyboard-shortcuts", label: "Keyboard shortcuts", path: "/settings/keyboard-shortcuts", icon: IconKeyboard },
    ],
  },
  {
    id: "sage-copilot",
    label: "Sage Copilot",
    items: [
      { id: "copilot-agents", label: "Copilot", path: "/settings/copilot-agents", icon: IconRobot },
      {
        id: "copilot-automations",
        label: "Automations",
        path: "/settings/copilot-automations",
        icon: IconHierarchy2,
      },
      {
        id: "copilot-data",
        label: "Data & permissions",
        path: "/settings/copilot-data",
        icon: IconDatabase,
      },
    ],
  },
  {
    id: "bookkeeping",
    label: "Accounting",
    items: [
      {
        id: "bank-accounts",
        label: "Banking",
        path: "/settings/bank-accounts",
        icon: IconBuildingBank,
      },
      {
        id: "banking-rules",
        label: "Banking rules",
        path: "/settings/banking-rules",
        icon: IconListCheck,
      },
      {
        id: "categories",
        label: "Categories",
        path: "/settings/categories",
        icon: IconTag,
      },
      {
        id: "invoicing",
        label: "Invoicing",
        path: "/settings/invoicing",
        icon: IconFileText,
      },
      {
        id: "bills-expenses",
        label: "Bills & expenses",
        path: "/settings/bills-expenses",
        icon: IconReceipt,
      },
      {
        id: "payment-methods",
        label: "Payment methods",
        path: "/settings/payment-methods",
        icon: IconWallet,
      },
    ],
  },
  {
    id: "business",
    label: "Business",
    items: [
      {
        id: "business-details",
        label: "Business details",
        path: "/settings/business-details",
        icon: IconBuilding,
      },
      { id: "users", label: "Users & roles", path: "/settings/users", icon: IconUsers },
      {
        id: "billing",
        label: "Billing & subscription",
        path: "/settings/billing",
        icon: IconCreditCard,
      },
      { id: "tax", label: "Tax & VAT", path: "/settings/tax", icon: IconPercentage },
    ],
  },
];

/**
 * Product routes mirror the sidebar IA (Sales, Expenses, Banking, Payroll, Reports).
 * No `/spend` prefix — that was a leftover from an earlier product framing.
 */
export const PRODUCT_SHELL_ROUTES = {
  root: "/",
  home: "/",
  v3Home: "/home",
  activity: "/activity",
  agents: "/agents",
  goals: "/goals",
  setupGuide: "/setup-guide",
  businessFeed: "/",
  businessFeedFull: "/feed",
  businessFeedTask: "/feed/tasks/mtd-income-tax-quarterly-update",
  insights: "/insights",
  pulse: "/pulse",
  banking: "/bank/transactions",
  bankAccounts: "/bank/accounts",
  bankTransactions: "/bank/transactions",
  bankingRules: "/settings/banking-rules",
  copilotAutomations: "/settings/copilot-automations",
  customers: "/customers",
  customersNew: "/customers/new",
  invoices: "/invoices",
  invoicesNew: "/invoices/new",
  recurringInvoices: "/invoices/recurring",
  expenses: "/expenses",
  bills: "/bills",
  suppliers: "/suppliers",
  /** @deprecated Use suppliers — kept for GlobalNav / old links. */
  vendors: "/suppliers",
  employees: "/employees",
  payRuns: "/pay-runs",
  payslips: "/payslips",
  leave: "/leave",
  pensions: "/pensions",
  paye: "/paye",
  payrollReports: "/payroll/reports",
  timesheets: "/timesheets",
  recruitment: "/recruitment",
  performance: "/performance",
  hrDocuments: "/hr/documents",
  reports: "/reports",
  vat: "/vat",
  taxCompliance: "/tax",
  incomeTax: "/tax/income-tax",
  cis: "/tax/cis",
  /** Account & settings drill-down (from the org menu). */
  settings: "/settings",
  accountSettings: "/settings",
  /** Copilot connectors catalogue — Home nav in Global Navigation V2. */
  connectors: "/connectors",
  clients: "/clients",
  /** Banking settings (legacy `/settings/connections` redirects here). */
  connections: "/settings/bank-accounts",
  /** @deprecated Use settings. */
  business: "/settings",
  /** @deprecated Use businessFeed — kept for legacy links. */
  askSage: "/",
  /** @deprecated Use businessFeed — kept for legacy links. */
  businessFeedLegacy: "/business-feed",
} as const;

/** Stable Business Feed task-detail route for tasks without a dedicated product page. */
export function getBusinessFeedTaskPath(taskId: string) {
  return `/feed/tasks/${encodeURIComponent(taskId)}`;
}

export const PRODUCT_SHELL_ASK_COPILOT = {
  label: "Ask Sage Copilot",
  logoSrc: "/copilot-logo.svg",
} as const;
