import { getAccountantClientToolLabel } from "../data/accountantClientToolsData";
import { BANKING_PAGES, getBankAccountById } from "../data/bankAccountsData";
import {
  PRODUCT_SHELL_BUSINESS_FEED,
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_SETTINGS_GROUPS,
} from "../data/productShellNav";
import { getGlobalNavigationItems } from "../data/globalNavigation";

/** App name shown in the browser tab after the page title. */
export const APP_DOCUMENT_TITLE = "Sage AI SMB Platform";

const PLAYGROUND_TITLES: Record<string, string> = {
  "/get-started": "Get started",
  "/welcome": "Personalise Sage",
  "/welcome/setup": "Personalise your Sage",
  "/setup-guide": "Your personalised plan",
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

  if (pathname.endsWith("/ask-sage")) {
    return PRODUCT_SHELL_BUSINESS_FEED.label;
  }

  if (pathname === "/bank/transactions") {
    return BANKING_PAGES.transactionsTitle;
  }

  if (pathname.startsWith("/bank/transactions/")) {
    const accountId = pathname.replace("/bank/transactions/", "").split("/")[0];
    const account = getBankAccountById(accountId);
    if (account) return account.name;
    return BANKING_PAGES.transactionsTitle;
  }

  const legacyBankingMatch = pathname.match(/^\/bank\/([^/]+)$/);
  if (legacyBankingMatch) {
    const account = getBankAccountById(legacyBankingMatch[1]);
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

  for (const item of getGlobalNavigationItems()) {
    if (item.path === pathname) return item.label;
  }

  const accountantToolTitle = getAccountantClientToolLabel(pathname);
  if (accountantToolTitle) return accountantToolTitle;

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
