import type { Icon } from "@tabler/icons-react";
import {
  IconAddressBook,
  IconArrowsLeftRight,
  IconBook,
  IconBuilding,
  IconBuildingBank,
  IconBuildingStore,
  IconCashBanknote,
  IconChartBar,
  IconFileText,
  IconReceipt,
  IconReceiptTax,
  IconRss,
  IconUsers,
} from "@tabler/icons-react";

export type NavigationMode = "ai-accounting" | "global";
export type NavigationAudience = "business-owner" | "accountant";

export type GlobalNavigationApp = {
  id: string;
  label: string;
  icon: Icon;
};

export type GlobalNavigationItem = {
  id: string;
  label: string;
  path: string;
  icon: Icon;
  end?: boolean;
};

export type GlobalNavigationGroup = {
  id: string;
  label?: string;
  items: GlobalNavigationItem[];
};

export const DEFAULT_NAVIGATION_MODE: NavigationMode = "ai-accounting";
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
        label: "Business feed",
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
        id: "bank-accounts",
        label: "Bank accounts",
        path: "/bank-accounts",
        icon: IconBuildingBank,
      },
      {
        id: "transactions",
        label: "Transactions",
        path: "/transactions",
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
