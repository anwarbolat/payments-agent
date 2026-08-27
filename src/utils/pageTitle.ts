import { getBankAccountById } from "../data/bankAccountsData";
import {
  PRODUCT_SHELL_BUSINESS_FEED,
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_SETTINGS_GROUPS,
  PRODUCT_SHELL_SETUP,
} from "../data/productShellNav";
import { GLOBAL_NAVIGATION_GROUPS } from "../data/globalNavigation";

/** App name shown in the browser tab after the page title. */
export const APP_DOCUMENT_TITLE = "Sage AI SMB Platform";

const PLAYGROUND_TITLES: Record<string, string> = {
  "/get-started": "Get started",
  "/welcome": "Let's make Sage work for you",
  "/carbon-components": "Carbon components",
  "/choice-picker": "Quick Pick UI",
  "/chat-driven-actions": "Chat-driven actions",
  "/example-page-1": "Quick Pick UI",
  "/example-page-2": "Example page 2",
  "/example-page-3": "Example page 3",
  "/example-page-4": "Example page 4",
  "/example-page-5": "Example page 5",
};

/** Resolve a short page title from the current route (matches on-page headings where possible). */
export function getPageTitle(pathname: string): string {
  if (pathname === "/" || pathname === "" || pathname === "/business-feed") {
    return PRODUCT_SHELL_BUSINESS_FEED.label;
  }

  if (pathname === "/home") {
    return "Home";
  }

  if (pathname === "/setup-guide") {
    return PRODUCT_SHELL_SETUP.label;
  }

  if (pathname.endsWith("/ask-sage")) {
    return PRODUCT_SHELL_BUSINESS_FEED.label;
  }

  const bankingMatch = pathname.match(/^\/bank\/([^/]+)$/);
  if (bankingMatch) {
    const account = getBankAccountById(bankingMatch[1]);
    if (account) return account.name;
  }

  if (pathname === "/invoices/recurring") {
    return "Recurring invoices";
  }

  const invoiceDetailMatch = pathname.match(/^\/invoices\/([^/]+)$/);
  if (invoiceDetailMatch) {
    return `Invoice ${decodeURIComponent(invoiceDetailMatch[1])}`;
  }

  if (pathname === "/vat/2026-q2") {
    return "VAT return";
  }

  for (const group of PRODUCT_SHELL_NAV_GROUPS) {
    const match = group.items.find((item) => item.path === pathname);
    if (match) return match.label;

    for (const item of group.items) {
      const childMatch = item.children?.find((child) => child.path === pathname);
      if (childMatch) return childMatch.label;
    }
  }

  for (const group of GLOBAL_NAVIGATION_GROUPS) {
    const match = group.items.find((item) => item.path === pathname);
    if (match) return match.label;
  }

  if (pathname === "/settings") {
    return "Settings";
  }

  if (pathname.startsWith("/settings/")) {
    for (const group of PRODUCT_SHELL_SETTINGS_GROUPS) {
      const match = group.items.find((item) => item.path === pathname);
      if (match) return match.label;
    }
    return "Settings";
  }

  const playgroundTitle = PLAYGROUND_TITLES[pathname];
  if (playgroundTitle) return playgroundTitle;

  return "Page not found";
}

/** Format a browser tab title: "Bills · Sage AI SMB Platform". */
export function formatDocumentTitle(pathname: string): string {
  const pageTitle = getPageTitle(pathname);
  return `${pageTitle} · ${APP_DOCUMENT_TITLE}`;
}
