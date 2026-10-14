// MOCK DATA — replace with real API responses

import { formatPence, type CustomerInvoice, type CustomerRecord } from "./customerDetailData";
import { OPEN_CUSTOMER_QUOTES } from "./customerQuotesData";
import { INVOICE_LIST, type InvoiceListItem } from "./invoicesPageData";
import { mockDaysAgo, parseDDMMMYYYY } from "../utils/mockDates";

/** Matches the five portfolio segments on the Customers list. */
export type CustomerListTabId =
  | "quotes"
  | "drafts"
  | "outstanding"
  | "overdue"
  | "recently-paid";

export const CUSTOMER_PORTFOLIO_TAB_ORDER: CustomerListTabId[] = [
  "quotes",
  "drafts",
  "outstanding",
  "overdue",
  "recently-paid",
];

export const RECENTLY_PAID_WITHIN_DAYS = 30;

export type CustomerPortfolioSegment = {
  id: CustomerListTabId;
  amountPence: number;
  caption: string;
  barWeight: number;
};

function gbpToPence(amountGbp: number) {
  return Math.round(amountGbp * 100);
}

function countLabel(count: number, singular: string, pluralLabel: string) {
  return count === 1 ? `1 ${singular}` : `${count} ${pluralLabel}`;
}

function paidDaysAgoFromLabel(paidDate?: string): number | undefined {
  if (!paidDate) return undefined;
  const parsed = parseDDMMMYYYY(paidDate);
  if (!parsed) return undefined;
  return Math.round((mockDaysAgo(0).getTime() - parsed.getTime()) / 86_400_000);
}

function isRecentlyPaidInvoice(invoice: InvoiceListItem) {
  if (invoice.status !== "paid") return false;
  const days = paidDaysAgoFromLabel(invoice.paidDate ?? invoice.lastPaymentDate);
  return days !== undefined && days <= RECENTLY_PAID_WITHIN_DAYS;
}

function isRecentlyPaidCustomerInvoice(invoice: CustomerInvoice) {
  if (invoice.status !== "paid" || invoice.paidDaysAgo === undefined) return false;
  return invoice.paidDaysAgo <= RECENTLY_PAID_WITHIN_DAYS;
}

/** Portfolio totals for the summary strip — aligned with the Invoices workspace list. */
export function getCustomerListPortfolioSummary(): CustomerPortfolioSegment[] {
  const quotes = OPEN_CUSTOMER_QUOTES;
  const drafts = INVOICE_LIST.filter((invoice) => invoice.status === "drafts");
  const outstanding = INVOICE_LIST.filter((invoice) => invoice.status === "outstanding");
  const overdue = INVOICE_LIST.filter((invoice) => invoice.status === "overdue");
  const recentlyPaid = INVOICE_LIST.filter(isRecentlyPaidInvoice);

  const segments: Omit<CustomerPortfolioSegment, "barWeight">[] = [
    {
      id: "quotes",
      amountPence: quotes.reduce((total, quote) => total + quote.totalPence, 0),
      caption: countLabel(quotes.length, "quote", "quotes"),
    },
    {
      id: "drafts",
      amountPence: drafts.reduce((total, invoice) => total + gbpToPence(invoice.totalGbp), 0),
      caption: countLabel(drafts.length, "draft invoice", "draft invoices"),
    },
    {
      id: "outstanding",
      amountPence: outstanding.reduce(
        (total, invoice) => total + gbpToPence(invoice.outstandingGbp),
        0,
      ),
      caption: countLabel(outstanding.length, "outstanding", "outstanding"),
    },
    {
      id: "overdue",
      amountPence: overdue.reduce(
        (total, invoice) => total + gbpToPence(invoice.outstandingGbp),
        0,
      ),
      caption: countLabel(overdue.length, "overdue", "overdue"),
    },
    {
      id: "recently-paid",
      amountPence: recentlyPaid.reduce(
        (total, invoice) => total + gbpToPence(invoice.totalGbp),
        0,
      ),
      caption: countLabel(recentlyPaid.length, "recently paid", "recently paid"),
    },
  ];

  const totalWeight = segments.reduce((total, segment) => total + segment.amountPence, 0);

  return segments.map((segment) => ({
    ...segment,
    barWeight: totalWeight > 0 ? segment.amountPence : 1,
  }));
}

/** Which portfolio filters include this customer (drives list tabIds). */
export function getCustomerPortfolioTabIds(customer: CustomerRecord): CustomerListTabId[] {
  const tabIds = new Set<CustomerListTabId>();

  if (OPEN_CUSTOMER_QUOTES.some((quote) => quote.customerId === customer.id)) {
    tabIds.add("quotes");
  }

  if (customer.invoices.some((invoice) => invoice.status === "draft")) {
    tabIds.add("drafts");
  }

  if (customer.outstandingPence > customer.overduePence) {
    tabIds.add("outstanding");
  }

  if (customer.overdueInvoiceCount > 0) {
    tabIds.add("overdue");
  }

  const hasRecentPayment =
    customer.invoices.some(isRecentlyPaidCustomerInvoice) ||
    (customer.lastPayment !== undefined &&
      customer.lastPayment.daysAgo <= RECENTLY_PAID_WITHIN_DAYS);

  if (hasRecentPayment) {
    tabIds.add("recently-paid");
  }

  if (tabIds.size === 0 && !customer.archived) {
    tabIds.add("outstanding");
  }

  return CUSTOMER_PORTFOLIO_TAB_ORDER.filter((id) => tabIds.has(id));
}

export function formatPortfolioAmount(pence: number): string {
  return formatPence(pence);
}

export function portfolioTabAriaLabel(tabId: CustomerListTabId): string {
  const labels: Record<CustomerListTabId, string> = {
    quotes: "customers with open quotes",
    drafts: "customers with draft invoices",
    outstanding: "customers with outstanding invoices",
    overdue: "customers with overdue invoices",
    "recently-paid": "customers with recently paid invoices",
  };
  return labels[tabId];
}
