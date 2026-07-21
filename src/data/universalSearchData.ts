// MOCK DATA — replace with real API responses (universal / global search index)

import type { Icon } from "@tabler/icons-react";
import {
  IconArrowsLeftRight,
  IconBuildingStore,
  IconFileText,
  IconLayoutGrid,
  IconMessage,
  IconUsers,
} from "@tabler/icons-react";
import { ASK_SAGE_CHAT_HISTORY } from "./askSageCopilotData";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";
import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

/**
 * The kinds of records Universal search can return. Each maps to a group in
 * the results list (see UNIVERSAL_SEARCH_GROUPS below).
 */
export type UniversalSearchType =
  | "customer"
  | "invoice"
  | "transaction"
  | "supplier"
  | "chat"
  | "page";

export type UniversalSearchResult = {
  id: string;
  type: UniversalSearchType;
  /** Primary line shown in the result row. */
  title: string;
  /** Secondary line — context such as status, category, or account. */
  subtitle: string;
  /** Right-aligned trailing text (amounts, dates). Numbers are pre-formatted. */
  meta?: string;
  /** Where selecting the result takes the user. */
  path: string;
  /** Extra terms to match on that aren't shown in the row (e.g. references). */
  keywords?: string[];
  /**
   * For Copilot chats — the history id used to reopen the thread in chat + canvas.
   * When set, Universal search hops into Ask Sage instead of a plain route change.
   */
  chatHistoryId?: string;
};

/** Display config for each group: heading label, icon, and render order. */
export const UNIVERSAL_SEARCH_GROUPS: Record<
  UniversalSearchType,
  { label: string; icon: Icon; order: number }
> = {
  chat: { label: "Copilot chats", icon: IconMessage, order: 0 },
  customer: { label: "Customers", icon: IconUsers, order: 1 },
  invoice: { label: "Invoices", icon: IconFileText, order: 2 },
  transaction: { label: "Transactions", icon: IconArrowsLeftRight, order: 3 },
  supplier: { label: "Suppliers", icon: IconBuildingStore, order: 4 },
  page: { label: "Go to", icon: IconLayoutGrid, order: 5 },
};

function gbp(amount: number) {
  const formatted = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Math.abs(amount));
  if (amount < 0) return `−${formatted}`;
  if (amount > 0) return `+${formatted}`;
  return formatted;
}

/** MOCK — Rose & Rye customers (Sales). */
const CUSTOMERS: UniversalSearchResult[] = [
  {
    id: "cust-canny",
    type: "customer",
    title: "Canny Cakes Ltd",
    subtitle: "£0.00 outstanding · 4 invoices",
    path: PRODUCT_SHELL_ROUTES.customers,
    keywords: ["cake", "wholesale"],
  },
  {
    id: "cust-harvest",
    type: "customer",
    title: "Harvest Kitchen",
    subtitle: "£890.00 overdue · 3 invoices",
    path: PRODUCT_SHELL_ROUTES.customers,
    keywords: ["restaurant"],
  },
  {
    id: "cust-daily-loaf",
    type: "customer",
    title: "The Daily Loaf Café",
    subtitle: "£1,240.50 due · 2 invoices",
    path: PRODUCT_SHELL_ROUTES.customers,
    keywords: ["cafe", "coffee"],
  },
  {
    id: "cust-greenwich",
    type: "customer",
    title: "Greenwich Deli Co",
    subtitle: "£0.00 outstanding · 1 invoice",
    path: PRODUCT_SHELL_ROUTES.customers,
    keywords: ["deli"],
  },
  {
    id: "cust-riverside",
    type: "customer",
    title: "Riverside Bistro",
    subtitle: "£0.00 outstanding · 5 invoices",
    path: PRODUCT_SHELL_ROUTES.customers,
    keywords: ["bistro", "restaurant"],
  },
  {
    id: "cust-borough",
    type: "customer",
    title: "Borough Market Stall",
    subtitle: "£0.00 outstanding · 8 invoices",
    path: PRODUCT_SHELL_ROUTES.customers,
    keywords: ["market", "stall"],
  },
];

/** MOCK — invoices (amounts tie back to the customers above). */
const INVOICES: UniversalSearchResult[] = [
  {
    id: "inv-2045",
    type: "invoice",
    title: "INV-2045 · Riverside Bistro",
    subtitle: "Paid",
    meta: gbp(2105.75),
    path: PRODUCT_SHELL_ROUTES.invoices,
    keywords: ["riverside", "bistro"],
  },
  {
    id: "inv-2044",
    type: "invoice",
    title: "INV-2044 · Greenwich Deli Co",
    subtitle: "Draft",
    meta: gbp(312),
    path: PRODUCT_SHELL_ROUTES.invoices,
    keywords: ["greenwich", "deli"],
  },
  {
    id: "inv-2043",
    type: "invoice",
    title: "INV-2043 · The Daily Loaf Café",
    subtitle: "Sent · due in 9 days",
    meta: gbp(1240.5),
    path: PRODUCT_SHELL_ROUTES.invoices,
    keywords: ["daily", "loaf", "cafe"],
  },
  {
    id: "inv-2042",
    type: "invoice",
    title: "INV-2042 · Harvest Kitchen",
    subtitle: "Overdue by 6 days",
    meta: gbp(890),
    path: PRODUCT_SHELL_ROUTES.invoices,
    keywords: ["harvest", "kitchen"],
  },
  {
    id: "inv-2041",
    type: "invoice",
    title: "INV-2041 · Canny Cakes Ltd",
    subtitle: "Paid",
    meta: gbp(523.14),
    path: PRODUCT_SHELL_ROUTES.invoices,
    keywords: ["canny", "cakes"],
  },
];

/** MOCK — recent bank transactions across connected accounts. */
const TRANSACTIONS: UniversalSearchResult[] = [
  {
    id: "txn-canny",
    type: "transaction",
    title: "Faster payment from Canny Cakes Ltd",
    subtitle: `Barclays Business Current · ${formatDDMMMYYYY(mockDaysAgo(1))}`,
    meta: gbp(523.14),
    path: "/spend/banking/barclays-current",
    keywords: ["canny", "cakes", "income"],
  },
  {
    id: "txn-booker",
    type: "transaction",
    title: "Card payment — Booker Wholesale",
    subtitle: `Barclays Business Current · ${formatDDMMMYYYY(mockDaysAgo(1))}`,
    meta: gbp(-412.9),
    path: "/spend/banking/barclays-current",
    keywords: ["booker", "wholesale", "supplies"],
  },
  {
    id: "txn-rent",
    type: "transaction",
    title: "Standing order — Rent unit 4",
    subtitle: `Barclays Business Current · ${formatDDMMMYYYY(mockDaysAgo(2))}`,
    meta: gbp(-2850),
    path: "/spend/banking/barclays-current",
    keywords: ["rent", "premises"],
  },
  {
    id: "txn-british-gas",
    type: "transaction",
    title: "Direct debit — British Gas",
    subtitle: `Barclays Business Current · ${formatDDMMMYYYY(mockDaysAgo(0))}`,
    meta: gbp(-214.18),
    path: "/spend/banking/barclays-current",
    keywords: ["gas", "utilities", "energy"],
  },
  {
    id: "txn-harvest",
    type: "transaction",
    title: "Faster payment from Harvest Kitchen",
    subtitle: `Barclays Business Current · ${formatDDMMMYYYY(mockDaysAgo(5))}`,
    meta: gbp(890),
    path: "/spend/banking/barclays-current",
    keywords: ["harvest", "kitchen", "income"],
  },
  {
    id: "txn-packaging",
    type: "transaction",
    title: "Faster payment — Packaging Hub Ltd",
    subtitle: `Starling Business · ${formatDDMMMYYYY(mockDaysAgo(1))}`,
    meta: gbp(-188.4),
    path: "/spend/banking/starling-current",
    keywords: ["packaging", "supplies"],
  },
];

/** MOCK — suppliers (Expenses). */
const SUPPLIERS: UniversalSearchResult[] = [
  {
    id: "sup-booker",
    type: "supplier",
    title: "Booker Wholesale",
    subtitle: "Ingredients · £412.90 this month",
    path: PRODUCT_SHELL_ROUTES.suppliers,
    keywords: ["wholesale", "ingredients"],
  },
  {
    id: "sup-flour",
    type: "supplier",
    title: "Flour & Co Supplies",
    subtitle: "Ingredients · £640.00 this month",
    path: PRODUCT_SHELL_ROUTES.suppliers,
    keywords: ["flour", "baking"],
  },
  {
    id: "sup-packaging",
    type: "supplier",
    title: "Packaging Hub Ltd",
    subtitle: "Packaging · £188.40 this month",
    path: PRODUCT_SHELL_ROUTES.suppliers,
    keywords: ["packaging", "boxes"],
  },
  {
    id: "sup-british-gas",
    type: "supplier",
    title: "British Gas",
    subtitle: "Utilities · £214.18 this month",
    path: PRODUCT_SHELL_ROUTES.suppliers,
    keywords: ["gas", "energy", "utilities"],
  },
  {
    id: "sup-sage",
    type: "supplier",
    title: "Sage Business Cloud",
    subtitle: "Software · £79.00 this month",
    path: PRODUCT_SHELL_ROUTES.suppliers,
    keywords: ["software", "subscription"],
  },
];

/** MOCK — Copilot chat history, reused from the sidebar so it stays in sync. */
const CHATS: UniversalSearchResult[] = ASK_SAGE_CHAT_HISTORY.map((chat) => ({
  id: `chat-${chat.id}`,
  type: "chat",
  title: chat.title,
  subtitle: `Copilot chat · ${chat.meta}`,
  path: PRODUCT_SHELL_ROUTES.businessFeed,
  keywords: ["copilot", "chat"],
  chatHistoryId: chat.id,
}));

/** MOCK — key destinations, so search doubles as a quick navigator. */
const PAGES: UniversalSearchResult[] = [
  {
    id: "page-business-feed",
    type: "page",
    title: "Business feed",
    subtitle: "Your Copilot-powered feed",
    path: PRODUCT_SHELL_ROUTES.businessFeed,
    keywords: ["home", "feed", "copilot"],
  },
  {
    id: "page-insights",
    type: "page",
    title: "Insights",
    subtitle: "Business health & trends",
    path: PRODUCT_SHELL_ROUTES.insights,
  },
  {
    id: "page-pulse",
    type: "page",
    title: "Pulse",
    subtitle: "Live business signals",
    path: PRODUCT_SHELL_ROUTES.pulse,
  },
  {
    id: "page-banking",
    type: "page",
    title: "Bank Accounts",
    subtitle: "Review & reconcile transactions",
    path: PRODUCT_SHELL_ROUTES.banking,
    keywords: ["reconcile", "feed", "transactions"],
  },
  {
    id: "page-customers",
    type: "page",
    title: "Customers",
    subtitle: "Manage who you sell to",
    path: PRODUCT_SHELL_ROUTES.customers,
  },
  {
    id: "page-invoices",
    type: "page",
    title: "Invoices",
    subtitle: "Raise & track sales invoices",
    path: PRODUCT_SHELL_ROUTES.invoices,
  },
  {
    id: "page-bills",
    type: "page",
    title: "Bills",
    subtitle: "Capture & pay supplier bills",
    path: PRODUCT_SHELL_ROUTES.bills,
  },
  {
    id: "page-suppliers",
    type: "page",
    title: "Suppliers",
    subtitle: "Manage who you buy from",
    path: PRODUCT_SHELL_ROUTES.suppliers,
  },
  {
    id: "page-reports",
    type: "page",
    title: "Reporting",
    subtitle: "P&L, balance sheet & more",
    path: PRODUCT_SHELL_ROUTES.reports,
  },
  {
    id: "page-vat",
    type: "page",
    title: "VAT",
    subtitle: "Prepare & submit VAT returns",
    path: PRODUCT_SHELL_ROUTES.vat,
    keywords: ["tax", "hmrc", "return"],
  },
];

/** The full flat search index. Combine records once at module load. */
export const UNIVERSAL_SEARCH_INDEX: UniversalSearchResult[] = [
  ...CHATS,
  ...CUSTOMERS,
  ...INVOICES,
  ...TRANSACTIONS,
  ...SUPPLIERS,
  ...PAGES,
];

/**
 * Recent examples shown before the user types — a mix of content types so the
 * empty panel demonstrates the breadth of Universal search (not only chats).
 */
export const UNIVERSAL_SEARCH_SUGGESTIONS: UniversalSearchResult[] = [
  CHATS[0], // Daily business brief
  CUSTOMERS[0], // Canny Cakes Ltd
  INVOICES[3], // INV-2042 · Harvest Kitchen (overdue)
  TRANSACTIONS[0], // Faster payment from Canny Cakes
  SUPPLIERS[0], // Booker Wholesale
  PAGES[3], // Bank Accounts
].filter(Boolean);
export type UniversalSearchGroup = {
  type: UniversalSearchType;
  label: string;
  icon: Icon;
  results: UniversalSearchResult[];
};

/** Max rows shown per group so no single category floods the list. */
const PER_GROUP_LIMIT = 4;

function matchesQuery(result: UniversalSearchResult, needle: string) {
  const haystack = [result.title, result.subtitle, ...(result.keywords ?? [])]
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}

/**
 * Filter the index by a query and group the matches for display.
 * Returns groups in the order defined by UNIVERSAL_SEARCH_GROUPS.
 */
export function searchUniversalIndex(query: string): UniversalSearchGroup[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  const buckets = new Map<UniversalSearchType, UniversalSearchResult[]>();
  for (const result of UNIVERSAL_SEARCH_INDEX) {
    if (!matchesQuery(result, needle)) continue;
    const bucket = buckets.get(result.type) ?? [];
    if (bucket.length < PER_GROUP_LIMIT) bucket.push(result);
    buckets.set(result.type, bucket);
  }

  return [...buckets.entries()]
    .map(([type, results]) => ({
      type,
      label: UNIVERSAL_SEARCH_GROUPS[type].label,
      icon: UNIVERSAL_SEARCH_GROUPS[type].icon,
      results,
    }))
    .sort(
      (a, b) => UNIVERSAL_SEARCH_GROUPS[a.type].order - UNIVERSAL_SEARCH_GROUPS[b.type].order,
    );
}
