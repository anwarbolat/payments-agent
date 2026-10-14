import { getAccountantClientToolLabel } from "../data/accountantClientToolsData";
import { getBankAccountById } from "../data/bankAccountsData";
import {
  PRODUCT_SHELL_BUSINESS_FEED,
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_SETTINGS_GROUPS,
} from "../data/productShellNav";
import { BUSINESS_FEED_FULL_PAGE } from "../data/businessFeedFullPageData";
import { getBusinessFeedTaskPageData } from "../data/businessFeedTaskPageData";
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

type PageTitleOptions = {
  /** UIFork v2 uses Overview; v1 uses Feed. */
  businessFeedLabel?: string;
};

/** Resolve a short page title from the current route (matches on-page headings where possible). */
export function getPageTitle(pathname: string, options: PageTitleOptions = {}): string {
  const businessFeedLabel = options.businessFeedLabel ?? PRODUCT_SHELL_BUSINESS_FEED.label;

  if (pathname === "/" || pathname === "" || pathname === "/business-feed") {
    return businessFeedLabel;
  }

  if (pathname === "/feed") {
    return BUSINESS_FEED_FULL_PAGE.title;
  }

  const businessFeedTaskMatch = pathname.match(/^\/feed\/tasks\/([^/]+)$/);
  if (businessFeedTaskMatch) {
    const task = getBusinessFeedTaskPageData(decodeURIComponent(businessFeedTaskMatch[1]));
    if (task) return task.title;
  }

  if (pathname === "/client-feed") {
    return "Business feed";
  }

  if (pathname === "/home") {
    return "Home";
  }

  if (pathname === "/clients") {
    return "All clients";
  }

  if (pathname.endsWith("/ask-sage")) {
    return businessFeedLabel;
  }

  if (pathname === "/bank-accounts") {
    return "Bank accounts";
  }

  if (pathname === "/bank/accounts") {
    return "Accounts";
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
export function formatDocumentTitle(pathname: string, options: PageTitleOptions = {}): string {
  const pageTitle = getPageTitle(pathname, options);
  return `${pageTitle} · ${APP_DOCUMENT_TITLE}`;
}
