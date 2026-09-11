// MOCK DATA — replace with real practice client tool routes and permissions.

import {
  IconArrowsLeftRight,
  IconBook2,
  IconCalendarEvent,
  IconChartBar,
  IconHierarchy2,
  IconStack2,
} from "@tabler/icons-react";
import type { GlobalNavigationGroup } from "./globalNavigation";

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

export function getAccountantClientPanelGroups(
  accountActions: GlobalNavigationGroup[],
): GlobalNavigationGroup[] {
  return [...accountActions, ...ACCOUNTANT_CLIENT_TOOLS_GROUPS];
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
