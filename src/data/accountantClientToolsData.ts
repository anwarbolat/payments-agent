// MOCK DATA — replace with real practice client tool routes and permissions.

import {
  IconArrowsLeftRight,
  IconBook2,
  IconCalendarEvent,
  IconChartBar,
  IconHierarchy2,
  IconStack2,
} from "@tabler/icons-react";
import { getClientAccountActions, type GlobalNavigationGroup } from "./globalNavigation";
import { getAccountantClientNavigation } from "./accountantClientsData";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";

export const ACCOUNTANT_CLIENT_TOOL_ROUTES = {
  closeBooks: "/accountant/close-books",
  batchTransactions: "/accountant/batch-transactions",
  chartOfAccounts: "/accountant/chart-of-accounts",
  reconcile: "/accountant/reconcile",
  reports: "/accountant/reports",
  yearEnd: "/accountant/year-end",
} as const;

export type AccountantClientToolRoute =
  (typeof ACCOUNTANT_CLIENT_TOOL_ROUTES)[keyof typeof ACCOUNTANT_CLIENT_TOOL_ROUTES];

/** Sole-trader client books — accountant tools trimmed to period review and chart of accounts. */
export const SOLE_TRADER_ACCOUNTANT_CLIENT_TOOLS_GROUPS: GlobalNavigationGroup[] = [
  {
    id: "accountant-tools",
    label: "Accountant tools",
    items: [
      {
        id: "client-reconcile",
        label: "Period review",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.reconcile,
        icon: IconArrowsLeftRight,
      },
      {
        id: "chart-of-accounts",
        label: "Chart of Accounts",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.chartOfAccounts,
        icon: IconHierarchy2,
      },
    ],
  },
];

/** Accountant-only tools shown beneath account actions when a client is selected. */
export const ACCOUNTANT_CLIENT_TOOLS_GROUPS: GlobalNavigationGroup[] = [
  {
    id: "accountant-tools",
    label: "Accountant tools",
    items: [
      {
        id: "close-books",
        label: "Close books",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.closeBooks,
        icon: IconBook2,
      },
      {
        id: "batch-transactions",
        label: "Batch transactions",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.batchTransactions,
        icon: IconStack2,
      },
      {
        id: "chart-of-accounts",
        label: "Chart of Accounts",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.chartOfAccounts,
        icon: IconHierarchy2,
      },
      {
        id: "client-reconcile",
        label: "Period review",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.reconcile,
        icon: IconArrowsLeftRight,
      },
      {
        id: "accountant-reports",
        label: "Accountant Reports",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.reports,
        icon: IconChartBar,
      },
      {
        id: "year-end",
        label: "Year end",
        path: ACCOUNTANT_CLIENT_TOOL_ROUTES.yearEnd,
        icon: IconCalendarEvent,
      },
    ],
  },
];

export function getAccountantClientToolsGroups(
  navigation: "new-product" | "sole-trader",
): GlobalNavigationGroup[] {
  return navigation === "sole-trader"
    ? SOLE_TRADER_ACCOUNTANT_CLIENT_TOOLS_GROUPS
    : ACCOUNTANT_CLIENT_TOOLS_GROUPS;
}

export function getAccountantClientPanelGroups(
  accountActions: GlobalNavigationGroup[],
  navigation: "new-product" | "sole-trader" = "new-product",
): GlobalNavigationGroup[] {
  return [...accountActions, ...getAccountantClientToolsGroups(navigation)];
}

/** Default destination when opening a client's books from the practice client list. */
export function getAccountantClientLandingPath(clientId: string | null | undefined): string {
  const navigation = getAccountantClientNavigation(clientId);
  const groups = getAccountantClientPanelGroups(getClientAccountActions(navigation), navigation);

  const navigableItems = groups.flatMap((group) =>
    group.items.filter((item) => item.presentation !== "card"),
  );

  const accountActionItems = navigableItems.filter(
    (item) => !isAccountantClientToolPath(item.path),
  );

  return accountActionItems[0]?.path ?? navigableItems[0]?.path ?? PRODUCT_SHELL_ROUTES.bankTransactions;
}

export function getAccountantClientToolLabel(pathname: string): string | undefined {
  for (const group of ACCOUNTANT_CLIENT_TOOLS_GROUPS) {
    const match = group.items.find((item) => item.path === pathname);
    if (match) return match.label;
  }
  return undefined;
}

export function isAccountantClientToolPath(pathname: string): pathname is AccountantClientToolRoute {
  return Object.values(ACCOUNTANT_CLIENT_TOOL_ROUTES).includes(pathname as AccountantClientToolRoute);
}
