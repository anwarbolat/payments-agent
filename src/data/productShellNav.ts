import type { LucideIcon } from "lucide-react";
import {
  ChartColumn,
  ClipboardList,
  FileText,
  Inbox,
  Landmark,
  Lightbulb,
  Percent,
  Receipt,
  Store,
  Users,
} from "lucide-react";

export type ProductShellNavItem = {
  id: string;
  label: string;
  badge?: number;
  /** Route destination — omit when the item is an action-only control. */
  path?: string;
  /** Lucide icon for standard nav items. */
  icon?: LucideIcon;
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
  initials: "HS",
  name: "Harper Stone",
} as const;

export const PRODUCT_SHELL_BUSINESS_FEED = {
  label: "Business feed",
  pageDescription:
    "Powered by Sage Copilot. See finished work, tasks waiting for you, and jobs in progress. Open a task to continue, or ask for something new below.",
  newTaskLabel: "New task",
  recentTasksHeading: "Recent tasks",
  searchTasksPlaceholder: "Search tasks",
  searchTasksAriaLabel: "Search tasks",
  noMatchingTasks: "No matching tasks",
} as const;

/**
 * SMB platform navigation inspired by classic QuickBooks Online hubs.
 * Every area has a group heading + destinations (nothing sits alone).
 */
export const PRODUCT_SHELL_NAV_GROUPS: ProductShellNavGroup[] = [
  {
    id: "overview",
    items: [
      {
        id: "business-feed",
        label: PRODUCT_SHELL_BUSINESS_FEED.label,
        path: "/business-feed",
        icon: Inbox,
        badge: 2,
      },
      {
        id: "insights",
        label: "Insights",
        path: "/insights",
        icon: Lightbulb,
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
        icon: Landmark,
      },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      {
        id: "customers",
        label: "Customers",
        path: "/spend/customers",
        icon: Users,
      },
      {
        id: "invoices",
        label: "Invoices",
        path: "/spend/invoices",
        icon: FileText,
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
        icon: Receipt,
      },
      {
        id: "bills",
        label: "Bills",
        path: "/spend/bills",
        icon: ClipboardList,
      },
      {
        id: "suppliers",
        label: "Suppliers",
        path: "/spend/suppliers",
        icon: Store,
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
        icon: ChartColumn,
      },
      {
        id: "vat",
        label: "VAT",
        path: "/spend/vat",
        icon: Percent,
      },
    ],
  },
];

export const PRODUCT_SHELL_ROUTES = {
  root: "/",
  home: "/",
  setupGuide: "/",
  businessFeed: "/business-feed",
  insights: "/insights",
  banking: "/spend/banking",
  customers: "/spend/customers",
  invoices: "/spend/invoices",
  expenses: "/spend/expenses",
  bills: "/spend/bills",
  suppliers: "/spend/suppliers",
  /** @deprecated Use suppliers — kept for GlobalNav / old links. */
  vendors: "/spend/suppliers",
  reports: "/spend/reports",
  vat: "/spend/vat",
  settings: "/spend/settings",
  /** @deprecated Use settings. */
  business: "/spend/settings",
  /** @deprecated Use businessFeed — kept for legacy links. */
  askSage: "/business-feed",
} as const;

export const PRODUCT_SHELL_ASK_COPILOT = {
  label: "Ask Sage Copilot",
  logoSrc: "/copilot-logo.svg",
} as const;
