// MOCK DATA — replace with a real universal / global search index

import type { Icon } from "@tabler/icons-react";
import {
  IconArrowsLeftRight,
  IconBuildingStore,
  IconClipboardList,
  IconFileText,
  IconLayoutGrid,
  IconMessage,
  IconReceipt,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { ASK_SAGE_CHAT_HISTORY, type AskSageChatItem } from "./askSageCopilotData";
import { AGENT_HUB_TASK_SECTIONS, type AgentHubTask } from "./agentHubData";
import {
  BANK_ACCOUNTS,
  bankTransactionStatusLabel,
  formatBankAmount,
  type BankAccountTransactionStatus,
} from "./bankAccountsData";
import { BILLS_LIST, formatBillGbp } from "./billsPageData";
import {
  CUSTOMERS_PAGE_CONFIG,
  EMPLOYEES_PAGE_CONFIG,
  EXPENSES_PAGE_CONFIG,
  SUPPLIERS_PAGE_CONFIG,
} from "./entityListPagesData";
import {
  INVOICE_LIFECYCLE_LABELS,
  INVOICE_LIST,
  formatInvoiceGbp,
} from "./invoicesPageData";
import {
  DEFAULT_NAVIGATION_AUDIENCE,
  DEFAULT_PROTOTYPE_PERSONA,
  getFlatBusinessOwnerNavGroups,
  NEW_PRODUCT_FLAT_NAV_GROUPS,
  type GlobalNavigationGroup,
  type GlobalNavigationItem,
  type NavigationAudience,
  type PrototypePersona,
} from "./globalNavigation";
import {
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_ROUTES,
  PRODUCT_SHELL_SETTINGS_GROUPS,
  type ProductShellNavGroup,
  type ProductShellNavItem,
} from "./productShellNav";

/**
 * The kinds of records Universal search can return. Each maps to a group in
 * the results list (see UNIVERSAL_SEARCH_GROUPS below).
 */
export type UniversalSearchType =
  | "customer"
  | "invoice"
  | "bill"
  | "expense"
  | "transaction"
  | "supplier"
  | "employee"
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
   * For Copilot history — the id used to reopen the thread in chat + canvas.
   * When set, Universal search hops into Ask Sage instead of a plain route change.
   */
  chatHistoryId?: string;
  /**
   * For Business feed conversations — the task opened via startAgentHubTask.
   * Takes precedence over chatHistoryId when both are present.
   */
  agentHubTaskId?: string;
};

/** Display config for each group: heading label, icon, and render order. */
export const UNIVERSAL_SEARCH_GROUPS: Record<
  UniversalSearchType,
  { label: string; icon: Icon; order: number }
> = {
  chat: { label: "Copilot conversations", icon: IconMessage, order: 0 },
  page: { label: "Pages", icon: IconLayoutGrid, order: 1 },
  customer: { label: "Customers", icon: IconUsers, order: 2 },
  invoice: { label: "Invoices", icon: IconFileText, order: 3 },
  bill: { label: "Bills", icon: IconClipboardList, order: 4 },
  expense: { label: "Expenses", icon: IconReceipt, order: 5 },
  transaction: { label: "Transactions", icon: IconArrowsLeftRight, order: 6 },
  supplier: { label: "Suppliers", icon: IconBuildingStore, order: 7 },
  employee: { label: "Employees", icon: IconUser, order: 8 },
};

function listPath(base: string, query: string, tab = "all") {
  const params = new URLSearchParams({ tab, q: query });
  return `${base}?${params.toString()}`;
}

function bankTabForStatus(status: BankAccountTransactionStatus) {
  if (status === "excluded") return "excluded";
  if (status === "matched") return "posted";
  return "pending";
}

function collectNavPages(
  groups: readonly ProductShellNavGroup[],
  areaFallback: string,
): UniversalSearchResult[] {
  const results: UniversalSearchResult[] = [];

  const walk = (item: ProductShellNavItem, area: string) => {
    if (item.path) {
      results.push({
        id: `page-${item.id}`,
        type: "page",
        title: item.label,
        subtitle: area,
        path: item.path,
        keywords: [area, item.id, "page", "go to"],
      });
    }
    item.children?.forEach((child) => walk(child, area));
  };

  groups.forEach((group) => {
    const area = group.label ?? areaFallback;
    group.items.forEach((item) => walk(item, area));
  });

  return results;
}

function collectGlobalNavPages(
  groups: readonly GlobalNavigationGroup[],
  areaFallback: string,
): UniversalSearchResult[] {
  const results: UniversalSearchResult[] = [];

  const walk = (item: GlobalNavigationItem, area: string) => {
    if (item.presentation === "card") return;
    if (item.path) {
      results.push({
        id: `page-${item.id}`,
        type: "page",
        title: item.label,
        subtitle: area,
        path: item.path,
        keywords: [area, item.id, "page", "go to", item.label.toLowerCase()],
      });
    }
    item.children?.forEach((child) => walk(child, area));
  };

  groups.forEach((group) => {
    const area = group.label ?? areaFallback;
    group.items.forEach((item) => walk(item, area));
  });

  return results;
}

function uniqueByPath(pages: UniversalSearchResult[]) {
  const seen = new Set<string>();
  return pages.filter((page) => {
    if (seen.has(page.path)) return false;
    seen.add(page.path);
    return true;
  });
}

function uniqueById(pages: UniversalSearchResult[]) {
  const seen = new Set<string>();
  return pages.filter((page) => {
    if (seen.has(page.id)) return false;
    seen.add(page.id);
    return true;
  });
}

/** Destinations from product nav, settings, bank accounts, and a few extras. */
const PAGES: UniversalSearchResult[] = uniqueByPath([
  ...collectNavPages(PRODUCT_SHELL_NAV_GROUPS, "Go to"),
  ...collectNavPages(PRODUCT_SHELL_SETTINGS_GROUPS, "Settings"),
  ...BANK_ACCOUNTS.map((account) => ({
    id: `page-bank-${account.id}`,
    type: "page" as const,
    title: account.name,
    subtitle: `${account.institution} · Bank account`,
    path: account.path,
    keywords: [account.institution, account.accountType, "bank", "account", "feed"],
  })),
  {
    id: "page-setup-guide",
    type: "page",
    title: "Setup guide",
    subtitle: "Get started with Sage",
    path: PRODUCT_SHELL_ROUTES.setupGuide,
    keywords: ["onboarding", "welcome", "getting started"],
  },
  {
    id: "page-connectors",
    type: "page",
    title: "Connectors",
    subtitle: "Apps and data Copilot can use",
    path: PRODUCT_SHELL_ROUTES.connectors,
    keywords: ["integrations", "connections", "apps"],
  },
  {
    id: "page-recurring-invoices",
    type: "page",
    title: "Recurring invoices",
    subtitle: "Sales · repeating invoices",
    path: PRODUCT_SHELL_ROUTES.recurringInvoices,
    keywords: ["repeat", "schedule", "sales"],
  },
]);

const CUSTOMERS: UniversalSearchResult[] = CUSTOMERS_PAGE_CONFIG.rows.map((row) => ({
  id: `cust-${row.id}`,
  type: "customer",
  title: row.cells.customer,
  subtitle: `${row.cells.outstanding} outstanding · ${row.cells.openInvoices} open invoices`,
  path: listPath(PRODUCT_SHELL_ROUTES.customers, row.cells.customer),
  keywords: [row.cells.contact, "customer", "sales"],
}));

const INVOICES: UniversalSearchResult[] = INVOICE_LIST.map((invoice) => ({
  id: `inv-${invoice.id}`,
  type: "invoice",
  title: `${invoice.number} · ${invoice.customer}`,
  subtitle: INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus],
  meta: formatInvoiceGbp(invoice.totalGbp),
  path: invoice.detailPath ?? `${PRODUCT_SHELL_ROUTES.invoices}/${invoice.number}`,
  keywords: [invoice.number, invoice.customer, invoice.reference, invoice.status, "invoice", "sales"],
}));

const BILLS: UniversalSearchResult[] = BILLS_LIST.map((bill) => ({
  id: `bill-${bill.id}`,
  type: "bill",
  title: `${bill.reference} · ${bill.supplier}`,
  subtitle: bill.state,
  meta: formatBillGbp(bill.totalGbp),
  path: listPath(PRODUCT_SHELL_ROUTES.bills, bill.reference, bill.status),
  keywords: [bill.reference, bill.supplier, bill.status, "bill", "payable"],
}));

const EXPENSES: UniversalSearchResult[] = EXPENSES_PAGE_CONFIG.rows.map((row) => ({
  id: `exp-${row.id}`,
  type: "expense",
  title: `${row.cells.reference} · ${row.cells.supplier}`,
  subtitle: `${row.cells.status} · ${row.cells.category}`,
  meta: row.cells.total,
  path: listPath(PRODUCT_SHELL_ROUTES.expenses, row.cells.reference),
  keywords: [row.cells.supplier, row.cells.category, row.cells.reference, "expense", "receipt"],
}));

const TRANSACTIONS: UniversalSearchResult[] = BANK_ACCOUNTS.flatMap((account) =>
  account.transactions.map((transaction) => ({
    id: `txn-${account.id}-${transaction.id}`,
    type: "transaction" as const,
    title: transaction.merchantName,
    subtitle: `${account.name} · ${transaction.date} · ${bankTransactionStatusLabel(transaction.status)}`,
    meta: formatBankAmount(transaction.amount),
    path: listPath(account.path, transaction.merchantName, bankTabForStatus(transaction.status)),
    keywords: [
      transaction.description,
      transaction.merchantType,
      transaction.contact,
      transaction.category,
      transaction.matchedInvoiceReference,
      account.institution,
      account.name,
      "transaction",
      "bank",
    ].filter((value): value is string => Boolean(value)),
  })),
);

const SUPPLIERS: UniversalSearchResult[] = SUPPLIERS_PAGE_CONFIG.rows.map((row) => ({
  id: `sup-${row.id}`,
  type: "supplier",
  title: row.cells.supplier,
  subtitle: `${row.cells.category} · ${row.cells.amountOwed} owed`,
  path: listPath(PRODUCT_SHELL_ROUTES.suppliers, row.cells.supplier),
  keywords: [row.cells.contact, row.cells.category, "supplier", "vendor"],
}));

const EMPLOYEES: UniversalSearchResult[] = EMPLOYEES_PAGE_CONFIG.rows.map((row) => ({
  id: `emp-${row.id}`,
  type: "employee",
  title: row.cells.employee,
  subtitle: `${row.cells.role} · ${row.cells.department}`,
  meta: row.cells.monthlyGross,
  path: listPath(PRODUCT_SHELL_ROUTES.employees, row.cells.employee),
  keywords: [row.cells.role, row.cells.department, "employee", "payroll", "staff"],
}));

export function conversationFromHistory(chat: AskSageChatItem): UniversalSearchResult {
  return {
    id: `chat-hist-${chat.id}`,
    type: "chat",
    title: chat.title,
    subtitle: `Copilot chat · ${chat.meta}`,
    path: PRODUCT_SHELL_ROUTES.businessFeed,
    keywords: ["copilot", "chat", "conversation", chat.prompt, chat.meta],
    chatHistoryId: chat.id,
  };
}

export function conversationFromTask(task: AgentHubTask): UniversalSearchResult {
  return {
    id: `chat-task-${task.id}`,
    type: "chat",
    title: task.title,
    subtitle: task.lastMessage,
    path: PRODUCT_SHELL_ROUTES.businessFeed,
    keywords: [
      "copilot",
      "chat",
      "conversation",
      "feed",
      task.workflowPrompt,
      task.lastMessage,
    ].filter((value): value is string => Boolean(value)),
    agentHubTaskId: task.id,
  };
}

const HISTORY_CHATS: UniversalSearchResult[] = ASK_SAGE_CHAT_HISTORY.map(conversationFromHistory);

const SEEDED_FEED_CHATS: UniversalSearchResult[] = AGENT_HUB_TASK_SECTIONS.flatMap((section) =>
  section.tasks.map(conversationFromTask),
);

/** Flat sole-trader nav — pages and records that exist behind the left IA only. */
const FLAT_NAV_PAGES: UniversalSearchResult[] = uniqueById([
  ...collectGlobalNavPages(NEW_PRODUCT_FLAT_NAV_GROUPS, "Go to"),
  {
    id: "page-setup-guide",
    type: "page",
    title: "Setup guide",
    subtitle: "Getting started",
    path: PRODUCT_SHELL_ROUTES.setupGuide,
    keywords: ["onboarding", "welcome", "getting started", "setup"],
  },
  ...BANK_ACCOUNTS.map((account) => ({
    id: `page-bank-${account.id}`,
    type: "page" as const,
    title: account.name,
    subtitle: `${account.institution} · Transactions`,
    path: account.path,
    keywords: [account.institution, account.accountType, "bank", "account", "transactions"],
  })),
]);

/** The full flat search index. Combine records once at module load. */
export const UNIVERSAL_SEARCH_INDEX: UniversalSearchResult[] = [
  ...HISTORY_CHATS,
  ...SEEDED_FEED_CHATS,
  ...CUSTOMERS,
  ...INVOICES,
  ...BILLS,
  ...EXPENSES,
  ...TRANSACTIONS,
  ...SUPPLIERS,
  ...EMPLOYEES,
  ...PAGES,
];

export const FLAT_NAV_SEARCH_INDEX: UniversalSearchResult[] = [
  ...CUSTOMERS,
  ...INVOICES,
  ...TRANSACTIONS,
  ...FLAT_NAV_PAGES,
];

/**
 * Recent examples shown before the user types — a mix of pages, data, and
 * Copilot conversations so the empty panel shows the breadth of search.
 */
export const UNIVERSAL_SEARCH_SUGGESTIONS: UniversalSearchResult[] = [
  HISTORY_CHATS[0],
  SEEDED_FEED_CHATS[0],
  CUSTOMERS[0],
  INVOICES.find((invoice) => invoice.subtitle === "Overdue") ?? INVOICES[0],
  TRANSACTIONS[0],
  PAGES.find((page) => page.path === PRODUCT_SHELL_ROUTES.banking) ?? PAGES[0],
].filter(Boolean);

/** Recent rows aligned to flat nav — no Copilot threads. */
export const FLAT_NAV_SEARCH_SUGGESTIONS: UniversalSearchResult[] = [
  FLAT_NAV_PAGES.find((page) => page.path === PRODUCT_SHELL_ROUTES.setupGuide),
  FLAT_NAV_PAGES.find((page) => page.path === PRODUCT_SHELL_ROUTES.home),
  TRANSACTIONS[0],
  INVOICES.find((invoice) => invoice.subtitle === "Overdue") ?? INVOICES[0],
  CUSTOMERS[0],
  FLAT_NAV_PAGES.find((page) => page.path === "/payments"),
  FLAT_NAV_PAGES.find((page) => page.path === PRODUCT_SHELL_ROUTES.incomeTax),
].filter((result): result is UniversalSearchResult => Boolean(result));

export type UniversalSearchConfig = {
  index: UniversalSearchResult[];
  suggestions: UniversalSearchResult[];
  /** When false, live Copilot task threads are excluded from search. */
  allowLiveChats: boolean;
};

export function getUniversalSearchConfig(
  audience: NavigationAudience = DEFAULT_NAVIGATION_AUDIENCE,
  persona: PrototypePersona = DEFAULT_PROTOTYPE_PERSONA,
): UniversalSearchConfig {
  if (getFlatBusinessOwnerNavGroups(audience, persona)) {
    return {
      index: FLAT_NAV_SEARCH_INDEX,
      suggestions: FLAT_NAV_SEARCH_SUGGESTIONS,
      allowLiveChats: false,
    };
  }

  return {
    index: UNIVERSAL_SEARCH_INDEX,
    suggestions: UNIVERSAL_SEARCH_SUGGESTIONS,
    allowLiveChats: true,
  };
}

export type UniversalSearchGroup = {
  type: UniversalSearchType;
  label: string;
  icon: Icon;
  results: UniversalSearchResult[];
};

/** Max rows shown per group so no single category floods the list. */
const PER_GROUP_LIMIT = 5;

function matchesQuery(result: UniversalSearchResult, needle: string) {
  const haystack = [
    result.title,
    result.subtitle,
    result.meta,
    ...(result.keywords ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return needle
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export function mergeSearchIndex(
  extras: UniversalSearchResult[] = [],
  base: UniversalSearchResult[] = UNIVERSAL_SEARCH_INDEX,
): UniversalSearchResult[] {
  if (!extras.length) return base;
  const seen = new Set(extras.map((result) => result.id));
  return [...extras, ...base.filter((result) => !seen.has(result.id))];
}

/**
 * Filter the index by a query and group the matches for display.
 * `extras` lets live Copilot conversations (created this session) join the index.
 * Returns groups in the order defined by UNIVERSAL_SEARCH_GROUPS.
 */
export function searchUniversalIndex(
  query: string,
  extras: UniversalSearchResult[] = [],
  base: UniversalSearchResult[] = UNIVERSAL_SEARCH_INDEX,
): UniversalSearchGroup[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  const buckets = new Map<UniversalSearchType, UniversalSearchResult[]>();
  for (const result of mergeSearchIndex(extras, base)) {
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
