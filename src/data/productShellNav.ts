import type { Icon } from "@tabler/icons-react";
import {
  IconActivity,
  IconAddressBook,
  IconBell,
  IconBook,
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
  IconPercentage,
  IconPigMoney,
  IconPlug,
  IconReceipt,
  IconRobot,
  IconRss,
  IconSettings2,
  IconShieldCheck,
  IconSparkles,
  IconUser,
  IconUsers,
  IconWallet,
} from "@tabler/icons-react";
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

/** Sage mark shown in the workspace switcher trigger. */
export const PRODUCT_SHELL_SAGE_LOGO_SRC = "/sage-icon.png";

export const PRODUCT_SHELL_SETUP = {
  label: "Setup guide",
  nextStep: "Next: Connect your bank",
  /** 0–100 */
  progress: 72,
} as const;

export const PRODUCT_SHELL_USER = {
  initials: "KM",
  name: "Kyle Mayne",
  /** Business owner avatar shown in the product header. */
  avatarSrc: "/avatars/kyle-mayne.png",
} as const;

export const PRODUCT_SHELL_BUSINESS_FEED = {
  label: "Business feed",
  recentTasksHeading: "Recent",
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
        path: "/spend/invoices",
        icon: IconFileText,
      },
      {
        id: "customers",
        label: "Customers",
        path: "/spend/customers",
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
        path: "/spend/expenses",
        icon: IconReceipt,
      },
      {
        id: "bills",
        label: "Bills",
        path: "/spend/bills",
        icon: IconClipboardList,
      },
      {
        id: "suppliers",
        label: "Suppliers",
        path: "/spend/suppliers",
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
        label: "Bank Accounts",
        path: "/spend/banking",
        icon: IconBuildingBank,
        opensSubmenu: true,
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
        path: "/spend/pay-runs",
        icon: IconCashBanknote,
      },
      {
        id: "leave",
        label: "Leave",
        path: "/spend/leave",
        icon: IconCalendarEvent,
      },
      {
        id: "pensions",
        label: "Pensions",
        path: "/spend/pensions",
        icon: IconPigMoney,
      },
      {
        id: "employees",
        label: "Employees",
        path: "/spend/employees",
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
        path: "/spend/reports",
        icon: IconChartBar,
      },
      {
        id: "vat",
        label: "VAT",
        path: "/spend/vat",
        icon: IconPercentage,
      },
      {
        id: "tax-compliance",
        label: "Tax & Compliance",
        path: "/spend/tax-compliance",
        icon: IconShieldCheck,
        children: [
          {
            id: "tax-compliance-vat",
            label: "VAT Returns",
            path: "/spend/vat",
          },
          {
            id: "tax-compliance-income-tax",
            label: "Income Tax",
            path: "/spend/tax-compliance/income-tax",
          },
          {
            id: "tax-compliance-cis",
            label: "CIS",
            path: "/spend/tax-compliance/cis",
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
 */
export const PRODUCT_SHELL_SETTINGS_GROUPS: ProductShellNavGroup[] = [
  {
    id: "personal",
    label: "Personal",
    items: [
      { id: "preferences", label: "Preferences", path: "/settings/preferences", icon: IconSettings2 },
      { id: "profile", label: "Profile", path: "/settings/profile", icon: IconUser },
      { id: "notifications", label: "Notifications", path: "/settings/notifications", icon: IconBell },
      {
        id: "security",
        label: "Security & access",
        path: "/settings/security",
        icon: IconShieldCheck,
      },
      {
        id: "connections",
        label: "Connections",
        path: "/settings/connections",
        icon: IconPlug,
      },
    ],
  },
  {
    id: "sage-copilot",
    label: "Sage Copilot",
    items: [
      { id: "copilot-agents", label: "Copilot agents", path: "/settings/copilot-agents", icon: IconRobot },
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
      {
        id: "copilot-suggestions",
        label: "Suggestions",
        path: "/settings/copilot-suggestions",
        icon: IconSparkles,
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
  {
    id: "bookkeeping",
    label: "Bookkeeping",
    items: [
      {
        id: "bank-accounts",
        label: "Bank accounts",
        path: "/settings/bank-accounts",
        icon: IconBuildingBank,
      },
      { id: "invoicing", label: "Invoicing", path: "/settings/invoicing", icon: IconFileText },
      {
        id: "chart-of-accounts",
        label: "Chart of accounts",
        path: "/settings/chart-of-accounts",
        icon: IconBook,
      },
      {
        id: "payment-methods",
        label: "Payment methods",
        path: "/settings/payment-methods",
        icon: IconWallet,
      },
    ],
  },
];

export const PRODUCT_SHELL_ROUTES = {
  root: "/",
  home: "/",
  v3Home: "/home",
  setupGuide: "/setup-guide",
  businessFeed: "/",
  insights: "/insights",
  pulse: "/pulse",
  banking: "/spend/banking",
  customers: "/spend/customers",
  invoices: "/spend/invoices",
  expenses: "/spend/expenses",
  bills: "/spend/bills",
  suppliers: "/spend/suppliers",
  /** @deprecated Use suppliers — kept for GlobalNav / old links. */
  vendors: "/spend/suppliers",
  employees: "/spend/employees",
  payRuns: "/spend/pay-runs",
  leave: "/spend/leave",
  pensions: "/spend/pensions",
  reports: "/spend/reports",
  vat: "/spend/vat",
  taxCompliance: "/spend/tax-compliance",
  incomeTax: "/spend/tax-compliance/income-tax",
  cis: "/spend/tax-compliance/cis",
  settings: "/spend/settings",
  /** Account & settings drill-down (from the org menu). */
  accountSettings: "/settings",
  /** Connected services (Gmail, banks, HMRC, etc.). */
  connections: "/settings/connections",
  /** @deprecated Use settings. */
  business: "/spend/settings",
  /** @deprecated Use businessFeed — kept for legacy links. */
  askSage: "/",
  /** @deprecated Use businessFeed — kept for legacy links. */
  businessFeedLegacy: "/business-feed",
} as const;

export const PRODUCT_SHELL_ASK_COPILOT = {
  label: "Ask Sage Copilot",
  logoSrc: "/copilot-logo.svg",
} as const;
