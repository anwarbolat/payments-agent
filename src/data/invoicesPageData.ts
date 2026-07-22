// MOCK DATA — replace with real API responses

import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

/** Sales invoice list tabs — mirrors a typical AR funnel. */
export const INVOICE_TABS = [
  { id: "drafts", label: "Drafts", panelId: "invoices-panel-drafts" },
  { id: "outstanding", label: "Outstanding", panelId: "invoices-panel-outstanding" },
  { id: "overdue", label: "Overdue", panelId: "invoices-panel-overdue" },
  { id: "paid", label: "Paid", panelId: "invoices-panel-paid" },
] as const;

export type InvoiceTabId = (typeof INVOICE_TABS)[number]["id"];

export type InvoiceListItem = {
  id: string;
  number: string;
  customer: string;
  /** Invoice date — DD MMM YYYY */
  invoiceDate: string;
  /** Due date — DD MMM YYYY */
  dueDate: string;
  /** Paid date — DD MMM YYYY (paid tab only) */
  paidDate?: string;
  /** Gross total in GBP */
  totalGbp: number;
  /** Amount still owed in GBP (0 when paid or draft) */
  outstandingGbp: number;
  /** Days past due — overdue tab only */
  daysOverdue?: number;
  status: InvoiceTabId;
  /**
   * When set, the list row is clickable and navigates to this path.
   * PROTOTYPE: only SI-2851 is wired to a detail page so far.
   */
  detailPath?: string;
};

export const INVOICES_PAGE = {
  title: "Invoices",
  createLabel: "New invoice",
  recurringLabel: "Recurring invoices",
  pageSize: 10,
  empty: {
    drafts: {
      title: "No draft invoices",
      body: "Start a new invoice to see drafts here.",
    },
    outstanding: {
      title: "No outstanding invoices",
      body: "Sent invoices waiting for payment will appear here.",
    },
    overdue: {
      title: "No overdue invoices",
      body: "Invoices past their due date will show up in this list.",
    },
    paid: {
      title: "No paid invoices yet",
      body: "Once customers pay, invoices move here for your records.",
    },
  },
} as const;

/** Format GBP for list columns — UK style with two decimal places. */
export function formatInvoiceGbp(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

/**
 * Rose & Rye bakery sales invoices across draft / outstanding / overdue / paid.
 * Amounts are source-of-truth numbers — format at render time.
 */
export const INVOICE_LIST: InvoiceListItem[] = [
  // —— Drafts ——
  {
    id: "draft-1",
    number: "SI-2851",
    customer: "Greenwich Deli Co",
    invoiceDate: "21 Jul 2026",
    dueDate: "04 Aug 2026",
    totalGbp: 312.0,
    outstandingGbp: 0,
    status: "drafts",
    detailPath: "/spend/invoices/SI-2851",
  },
  {
    id: "draft-2",
    number: "SI-2850",
    customer: "Borough Market Bakery",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(2)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-12)),
    totalGbp: 186.4,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-3",
    number: "SI-2849",
    customer: "The Daily Loaf Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(3)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-11)),
    totalGbp: 94.8,
    outstandingGbp: 0,
    status: "drafts",
  },

  // —— Outstanding (not yet due or within terms) — 12 rows for pagination ——
  {
    id: "out-1",
    number: "SI-2847",
    customer: "Canny Cakes Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(5)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-9)),
    totalGbp: 523.14,
    outstandingGbp: 523.14,
    status: "outstanding",
  },
  {
    id: "out-2",
    number: "SI-2846",
    customer: "Riverside Bistro",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(6)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-8)),
    totalGbp: 890.0,
    outstandingGbp: 890.0,
    status: "outstanding",
  },
  {
    id: "out-3",
    number: "SI-2845",
    customer: "Harvest Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(7)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-7)),
    totalGbp: 412.5,
    outstandingGbp: 412.5,
    status: "outstanding",
  },
  {
    id: "out-4",
    number: "SI-2844",
    customer: "Flour Power Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(8)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-6)),
    totalGbp: 275.0,
    outstandingGbp: 275.0,
    status: "outstanding",
  },
  {
    id: "out-5",
    number: "SI-2843",
    customer: "Southbank Coffee Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(9)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-5)),
    totalGbp: 156.75,
    outstandingGbp: 156.75,
    status: "outstanding",
  },
  {
    id: "out-6",
    number: "SI-2842",
    customer: "Peckham Provisions",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(10)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-4)),
    totalGbp: 640.2,
    outstandingGbp: 640.2,
    status: "outstanding",
  },
  {
    id: "out-7",
    number: "SI-2841",
    customer: "Battersea Brunch House",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(11)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-3)),
    totalGbp: 198.0,
    outstandingGbp: 198.0,
    status: "outstanding",
  },
  {
    id: "out-8",
    number: "SI-2840",
    customer: "Clapham Common Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(12)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-2)),
    totalGbp: 334.6,
    outstandingGbp: 334.6,
    status: "outstanding",
  },
  {
    id: "out-9",
    number: "SI-2839",
    customer: "Oval Office Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(13)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-1)),
    totalGbp: 221.9,
    outstandingGbp: 221.9,
    status: "outstanding",
  },
  {
    id: "out-10",
    number: "SI-2838",
    customer: "Brixton Bread Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(4)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-10)),
    totalGbp: 487.25,
    outstandingGbp: 487.25,
    status: "outstanding",
  },
  {
    id: "out-11",
    number: "SI-2837",
    customer: "Camberwell Canteen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(3)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-11)),
    totalGbp: 145.0,
    outstandingGbp: 145.0,
    status: "outstanding",
  },
  {
    id: "out-12",
    number: "SI-2836",
    customer: "Kennington Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(2)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-12)),
    totalGbp: 368.4,
    outstandingGbp: 368.4,
    status: "outstanding",
  },

  // —— Overdue — includes the three chased in the business health brief ——
  {
    id: "over-1",
    number: "SI-482",
    customer: "Whisk & Whip",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(26)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(12)),
    totalGbp: 200.5,
    outstandingGbp: 200.5,
    daysOverdue: 12,
    status: "overdue",
  },
  {
    id: "over-2",
    number: "SI-193",
    customer: "The Cookie Jar",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(23)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(9)),
    totalGbp: 175.25,
    outstandingGbp: 175.25,
    daysOverdue: 9,
    status: "overdue",
  },
  {
    id: "over-3",
    number: "SI-521",
    customer: "Savory Sweets",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(19)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(5)),
    totalGbp: 300.0,
    outstandingGbp: 300.0,
    daysOverdue: 5,
    status: "overdue",
  },
  {
    id: "over-4",
    number: "SI-2612",
    customer: "Canny Cakes Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(32)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(18)),
    totalGbp: 412.0,
    outstandingGbp: 412.0,
    daysOverdue: 18,
    status: "overdue",
  },
  {
    id: "over-5",
    number: "SI-2491",
    customer: "Canny Cakes Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(40)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(26)),
    totalGbp: 203.5,
    outstandingGbp: 203.5,
    daysOverdue: 26,
    status: "overdue",
  },

  // —— Paid — 11 rows for pagination ——
  {
    id: "paid-1",
    number: "SI-2835",
    customer: "Canny Cakes Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(20)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(6)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(1)),
    totalGbp: 523.14,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-2",
    number: "SI-2834",
    customer: "Riverside Bistro",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(28)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(14)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(3)),
    totalGbp: 2105.75,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-3",
    number: "SI-2833",
    customer: "The Daily Loaf Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(30)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(16)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(4)),
    totalGbp: 1240.5,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-4",
    number: "SI-2832",
    customer: "Harvest Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(35)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(21)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(8)),
    totalGbp: 890.0,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-5",
    number: "SI-2831",
    customer: "Borough Market Bakery",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(38)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(24)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(10)),
    totalGbp: 456.0,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-6",
    number: "SI-2830",
    customer: "Southbank Coffee Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(42)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(28)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(12)),
    totalGbp: 178.25,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-7",
    number: "SI-2829",
    customer: "Peckham Provisions",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(45)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(31)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(15)),
    totalGbp: 612.8,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-8",
    number: "SI-2828",
    customer: "Flour Power Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(48)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(34)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(18)),
    totalGbp: 320.0,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-9",
    number: "SI-2827",
    customer: "Battersea Brunch House",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(50)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(36)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(20)),
    totalGbp: 95.5,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-10",
    number: "SI-2826",
    customer: "Clapham Common Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(55)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(41)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(22)),
    totalGbp: 267.9,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-11",
    number: "SI-2825",
    customer: "Brixton Bread Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(60)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(46)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(25)),
    totalGbp: 534.6,
    outstandingGbp: 0,
    status: "paid",
  },
];

export function getInvoicesForTab(tabId: InvoiceTabId): InvoiceListItem[] {
  return INVOICE_LIST.filter((invoice) => invoice.status === tabId);
}

export function getInvoiceTabCounts(): Record<InvoiceTabId, number> {
  return {
    drafts: getInvoicesForTab("drafts").length,
    outstanding: getInvoicesForTab("outstanding").length,
    overdue: getInvoicesForTab("overdue").length,
    paid: getInvoicesForTab("paid").length,
  };
}

export function getInvoiceListItemByNumber(invoiceNumber: string) {
  return INVOICE_LIST.find((invoice) => invoice.number === invoiceNumber);
}
