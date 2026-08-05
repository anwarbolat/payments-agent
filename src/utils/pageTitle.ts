import { getBankAccountById } from "../data/bankAccountsData";
import {
  PRODUCT_SHELL_BUSINESS_FEED,
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_SETTINGS_GROUPS,
  PRODUCT_SHELL_SETUP,
} from "../data/productShellNav";

/** App name shown in the browser tab after the page title. */
export const APP_DOCUMENT_TITLE = "Sage AI SMB Platform";

const PLAYGROUND_TITLES: Record<string, string> = {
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

  const bankingMatch = pathname.match(/^\/spend\/banking\/([^/]+)$/);
  if (bankingMatch) {
    const account = getBankAccountById(bankingMatch[1]);
    if (account) return account.name;
  }

  const invoiceDetailMatch = pathname.match(/^\/spend\/invoices\/([^/]+)$/);
  if (invoiceDetailMatch) {
    return `Invoice ${decodeURIComponent(invoiceDetailMatch[1])}`;
  }

  if (pathname === "/spend/vat/2026-q2") {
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

  if (pathname === "/spend/settings") {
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
