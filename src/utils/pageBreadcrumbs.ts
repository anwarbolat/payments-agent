// Route-derived breadcrumb trails for the product shell (Carbon Breadcrumbs).
// Parent links only — the page heading carries the current title.

import { getAccountantClientToolLabel } from "../data/accountantClientToolsData";
import {
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_ROUTES,
} from "../data/productShellNav";
import { getCustomerRecord } from "../data/customerDetailData";
export type PageBreadcrumbItem = {
  label: string;
  to: string;
};

function parentLink(label: string, to: string): PageBreadcrumbItem[] {
  return [{ label, to }];
}

function ancestorLinks(...items: PageBreadcrumbItem[]): PageBreadcrumbItem[] {
  return items;
}

function findNavItem(path: string) {
  for (const group of PRODUCT_SHELL_NAV_GROUPS) {
    for (const item of group.items) {
      if (item.path === path) return item;
      const child = item.children?.find((entry) => entry.path === path);
      if (child) return child;
    }
  }
  return undefined;
}

/**
 * Parent-only breadcrumb for nested routes. Top-level list pages return null.
 */
export function resolvePageBreadcrumbs(pathname: string): PageBreadcrumbItem[] | null {
  if (
    pathname === "/" ||
    pathname === "/business-feed" ||
    pathname === "/home" ||
    pathname === "/get-started" ||
    pathname.startsWith("/welcome")
  ) {
    return null;
  }

  const customerActivity = pathname.match(/^\/customers\/([^/]+)\/activity$/);
  if (customerActivity) {
    const customer = getCustomerRecord(customerActivity[1]);
    if (customer) {
      return ancestorLinks(
        { label: "Customers", to: PRODUCT_SHELL_ROUTES.customers },
        { label: customer.name, to: `/customers/${customer.id}` },
      );
    }
    return parentLink("Customers", PRODUCT_SHELL_ROUTES.customers);
  }

  if (pathname.match(/^\/customers\/[^/]+$/)) {
    return parentLink("Customers", PRODUCT_SHELL_ROUTES.customers);
  }

  if (
    pathname.match(/^\/invoices\/[^/]+$/) &&
    pathname !== `${PRODUCT_SHELL_ROUTES.invoices}/new` &&
    pathname !== `${PRODUCT_SHELL_ROUTES.invoices}/recurring`
  ) {
    /* Invoice detail renders its own trail (tab-aware parent + pager) in the page header. */
    return null;
  }

  if (pathname.startsWith("/settings/") && pathname !== PRODUCT_SHELL_ROUTES.settings) {
    return parentLink("Settings", PRODUCT_SHELL_ROUTES.settings);
  }

  if (pathname.match(/^\/bank\/transactions\/[^/]+$/)) {
    return parentLink("Bank transactions", PRODUCT_SHELL_ROUTES.bankTransactions);
  }

  const bankAccount = pathname.match(/^\/bank\/([^/]+)$/);
  if (
    bankAccount &&
    bankAccount[1] !== "accounts" &&
    bankAccount[1] !== "transactions"
  ) {
    return parentLink("Bank transactions", PRODUCT_SHELL_ROUTES.bankTransactions);
  }

  if (pathname.startsWith("/accountant/")) {
    if (getAccountantClientToolLabel(pathname)) {
      return parentLink("Clients", PRODUCT_SHELL_ROUTES.clients);
    }
  }

  if (pathname === "/feed") {
    return parentLink("Home", PRODUCT_SHELL_ROUTES.home);
  }

  if (pathname.match(/^\/feed\/tasks\/[^/]+$/)) {
    return ancestorLinks(
      { label: "Home", to: PRODUCT_SHELL_ROUTES.home },
      { label: "Business Feed", to: PRODUCT_SHELL_ROUTES.businessFeedFull },
    );
  }

  if (pathname === "/tax" || pathname.startsWith("/tax/")) {
    return null;
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length >= 2) {
    const parentPath = `/${segments[0]}`;
    const parent = findNavItem(parentPath);
    if (parent?.path) {
      return parentLink(parent.label, parent.path);
    }
  }

  if (findNavItem(pathname)) {
    return null;
  }

  return null;
}
