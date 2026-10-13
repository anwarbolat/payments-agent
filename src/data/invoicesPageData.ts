// MOCK DATA — replace with real API responses

import { ACCOUNTING_NAV_PAGE_SUBTITLES } from "./accountingNavPagesData";
import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

/** Sales invoice list tabs — mirrors a typical AR funnel. */
export const INVOICE_TABS = [
  { id: "drafts", label: "Drafts", panelId: "invoices-panel-drafts" },
  { id: "outstanding", label: "Outstanding", panelId: "invoices-panel-outstanding" },
  { id: "overdue", label: "Overdue", panelId: "invoices-panel-overdue" },
  { id: "paid", label: "Paid", panelId: "invoices-panel-paid" },
  { id: "voided", label: "Voided", panelId: "invoices-panel-voided" },
] as const;

export type InvoiceTabId = (typeof INVOICE_TABS)[number]["id"];

/** Finer status shown as plain text inside a tab. */
export type InvoiceLifecycleStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "part-paid"
  | "overdue"
  | "paid"
  | "voided";

export const INVOICE_LIFECYCLE_LABELS: Record<InvoiceLifecycleStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  "part-paid": "Part paid",
  overdue: "Overdue",
  paid: "Paid",
  voided: "Voided",
};

type InvoiceListSeed = {
  id: string;
  number: string;
  customer: string;
  invoiceDate: string;
  dueDate: string;
  paidDate?: string;
  totalGbp: number;
  outstandingGbp: number;
  daysOverdue?: number;
  status: InvoiceTabId;
  detailPath?: string;
};

export type InvoiceListItem = InvoiceListSeed & {
  /** Stable URL/selection key — displayed number can duplicate. */
  reference: string;
  lifecycleStatus: InvoiceLifecycleStatus;
  customerEmail: string;
  customerPhone: string;
  addressLines: string[];
  shippingAddressLines: string[];
  shippingSameAsInvoice: boolean;
  /** Set when a payment is recorded in-session (DD MMM YYYY). */
  lastPaymentDate?: string;
};

export const INVOICE_PAGE_SIZE_OPTIONS = [10, 25, 50, 100].map((size) => ({
  id: String(size),
  name: size,
}));

export const INVOICES_PAGE = {
  sectionLabel: "Sales",
  title: "Invoices",
  subtitle: ACCOUNTING_NAV_PAGE_SUBTITLES["/invoices"],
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
    voided: {
      title: "No voided invoices",
      body: "Voided invoices stay here for your records.",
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
const INVOICE_LIST_SEED: InvoiceListSeed[] = [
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
    detailPath: "/invoices/SI-2851",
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
  {
    id: "draft-4",
    number: "SI-2864",
    customer: "Dulwich Dining Room",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(1)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-13)),
    totalGbp: 428.5,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-5",
    number: "SI-2863",
    customer: "Herne Hill Hearth",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(4)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-10)),
    totalGbp: 156.0,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-6",
    number: "SI-2862",
    customer: "Streatham Stores",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(5)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-9)),
    totalGbp: 312.75,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-7",
    number: "SI-2861",
    customer: "Woolwich Wharf Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(6)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-8)),
    totalGbp: 890.0,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-8",
    number: "SI-2860",
    customer: "Deptford Diner",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(7)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-7)),
    totalGbp: 245.6,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-9",
    number: "SI-2859",
    customer: "Lewisham Loaf",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(8)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-6)),
    totalGbp: 178.25,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-10",
    number: "SI-2858",
    customer: "Greenwich Grain Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(9)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-5)),
    totalGbp: 534.0,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-11",
    number: "SI-2857",
    customer: "Canary Wharf Catering",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(10)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-4)),
    totalGbp: 1240.0,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-12",
    number: "SI-2856",
    customer: "Shoreditch Sourdough",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(11)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-3)),
    totalGbp: 367.4,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-13",
    number: "SI-2855",
    customer: "Islington Ivy Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(12)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-2)),
    totalGbp: 98.5,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-14",
    number: "SI-2854",
    customer: "Hackney Hearth Bakery",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(13)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-1)),
    totalGbp: 445.8,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-15",
    number: "SI-2853",
    customer: "Richmond Riverside Tea",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(14)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(0)),
    totalGbp: 210.0,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-16",
    number: "SI-2852",
    customer: "Putney Provisions",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(15)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(1)),
    totalGbp: 672.3,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-17",
    number: "SI-2848",
    customer: "Wandsworth Wharf Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(16)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(2)),
    totalGbp: 189.9,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-18",
    number: "SI-2878",
    customer: "Tooting Treats Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(17)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(3)),
    totalGbp: 301.15,
    outstandingGbp: 0,
    status: "drafts",
  },

  // —— Outstanding (not yet due or within terms) ——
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
  {
    id: "out-13",
    number: "SI-2877",
    customer: "Dulwich Dining Room",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(14)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(0)),
    totalGbp: 512.0,
    outstandingGbp: 512.0,
    status: "outstanding",
  },
  {
    id: "out-14",
    number: "SI-2876",
    customer: "Herne Hill Hearth",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(15)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(1)),
    totalGbp: 278.5,
    outstandingGbp: 278.5,
    status: "outstanding",
  },
  {
    id: "out-15",
    number: "SI-2875",
    customer: "Streatham Stores",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(16)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(2)),
    totalGbp: 445.75,
    outstandingGbp: 445.75,
    status: "outstanding",
  },
  {
    id: "out-16",
    number: "SI-2874",
    customer: "Woolwich Wharf Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(17)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(3)),
    totalGbp: 920.0,
    outstandingGbp: 920.0,
    status: "outstanding",
  },
  {
    id: "out-17",
    number: "SI-2873",
    customer: "Deptford Diner",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(18)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(4)),
    totalGbp: 167.2,
    outstandingGbp: 167.2,
    status: "outstanding",
  },
  {
    id: "out-18",
    number: "SI-2872",
    customer: "Lewisham Loaf",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(19)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(5)),
    totalGbp: 334.0,
    outstandingGbp: 334.0,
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
  {
    id: "over-6",
    number: "SI-2488",
    customer: "Greenwich Deli Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(35)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(21)),
    totalGbp: 456.0,
    outstandingGbp: 456.0,
    daysOverdue: 21,
    status: "overdue",
  },
  {
    id: "over-7",
    number: "SI-2485",
    customer: "Riverside Bistro",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(30)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(16)),
    totalGbp: 678.25,
    outstandingGbp: 678.25,
    daysOverdue: 16,
    status: "overdue",
  },
  {
    id: "over-8",
    number: "SI-2482",
    customer: "Harvest Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(28)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(14)),
    totalGbp: 312.0,
    outstandingGbp: 312.0,
    daysOverdue: 14,
    status: "overdue",
  },
  {
    id: "over-9",
    number: "SI-2479",
    customer: "Borough Market Bakery",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(25)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(11)),
    totalGbp: 189.75,
    outstandingGbp: 189.75,
    daysOverdue: 11,
    status: "overdue",
  },
  {
    id: "over-10",
    number: "SI-2476",
    customer: "Southbank Coffee Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(22)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(8)),
    totalGbp: 245.5,
    outstandingGbp: 245.5,
    daysOverdue: 8,
    status: "overdue",
  },
  {
    id: "over-11",
    number: "SI-2473",
    customer: "Peckham Provisions",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(20)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(6)),
    totalGbp: 534.0,
    outstandingGbp: 534.0,
    daysOverdue: 6,
    status: "overdue",
  },
  {
    id: "over-12",
    number: "SI-2470",
    customer: "Battersea Brunch House",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(18)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(4)),
    totalGbp: 167.8,
    outstandingGbp: 167.8,
    daysOverdue: 4,
    status: "overdue",
  },
  {
    id: "over-13",
    number: "SI-2467",
    customer: "Clapham Common Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(45)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(31)),
    totalGbp: 890.0,
    outstandingGbp: 890.0,
    daysOverdue: 31,
    status: "overdue",
  },
  {
    id: "over-14",
    number: "SI-2464",
    customer: "Oval Office Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(38)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(24)),
    totalGbp: 423.6,
    outstandingGbp: 423.6,
    daysOverdue: 24,
    status: "overdue",
  },
  {
    id: "over-15",
    number: "SI-2461",
    customer: "Brixton Bread Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(33)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(19)),
    totalGbp: 278.0,
    outstandingGbp: 278.0,
    daysOverdue: 19,
    status: "overdue",
  },
  {
    id: "over-16",
    number: "SI-2458",
    customer: "Camberwell Canteen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(29)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(15)),
    totalGbp: 156.25,
    outstandingGbp: 156.25,
    daysOverdue: 15,
    status: "overdue",
  },
  {
    id: "over-17",
    number: "SI-2455",
    customer: "Kennington Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(27)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(13)),
    totalGbp: 612.4,
    outstandingGbp: 612.4,
    daysOverdue: 13,
    status: "overdue",
  },
  {
    id: "over-18",
    number: "SI-2452",
    customer: "Shoreditch Sourdough",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(24)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(10)),
    totalGbp: 345.9,
    outstandingGbp: 345.9,
    daysOverdue: 10,
    status: "overdue",
  },

  // —— Paid ——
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
  {
    id: "paid-12",
    number: "SI-2824",
    customer: "Greenwich Grain Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(62)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(48)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(26)),
    totalGbp: 412.0,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-13",
    number: "SI-2823",
    customer: "Canary Wharf Catering",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(65)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(51)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(28)),
    totalGbp: 1890.5,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-14",
    number: "SI-2822",
    customer: "Islington Ivy Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(68)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(54)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(30)),
    totalGbp: 245.75,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-15",
    number: "SI-2821",
    customer: "Hackney Hearth Bakery",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(70)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(56)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(32)),
    totalGbp: 567.2,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-16",
    number: "SI-2820",
    customer: "Richmond Riverside Tea",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(72)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(58)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(34)),
    totalGbp: 134.0,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-17",
    number: "SI-2819",
    customer: "Putney Provisions",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(75)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(61)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(36)),
    totalGbp: 789.45,
    outstandingGbp: 0,
    status: "paid",
  },
  {
    id: "paid-18",
    number: "SI-2818",
    customer: "Wandsworth Wharf Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(78)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(64)),
    paidDate: formatDDMMMYYYY(mockDaysAgo(38)),
    totalGbp: 298.6,
    outstandingGbp: 0,
    status: "paid",
  },

  // Duplicate displayed numbers with distinct stable ids
  {
    id: "draft-shared-a",
    number: "SI-DRAFT",
    customer: "Greenwich Deli Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(1)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-13)),
    totalGbp: 96.0,
    outstandingGbp: 0,
    status: "drafts",
  },
  {
    id: "draft-shared-b",
    number: "SI-DRAFT",
    customer: "Borough Market Bakery",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(2)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-12)),
    totalGbp: 144.0,
    outstandingGbp: 0,
    status: "drafts",
  },

  // Voided
  {
    id: "void-1",
    number: "SI-2799",
    customer: "Canny Cakes Ltd",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(40)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(26)),
    totalGbp: 312.0,
    outstandingGbp: 0,
    status: "voided",
  },
  {
    id: "void-2",
    number: "SI-2794",
    customer: "Harvest Kitchen",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(44)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(30)),
    totalGbp: 188.5,
    outstandingGbp: 0,
    status: "voided",
  },
  {
    id: "void-3",
    number: "SI-2788",
    customer: "Southbank Coffee Co",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(52)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(38)),
    totalGbp: 420.0,
    outstandingGbp: 0,
    status: "voided",
  },
  {
    id: "void-4",
    number: "SI-2781",
    customer: "Peckham Provisions",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(58)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(44)),
    totalGbp: 267.25,
    outstandingGbp: 0,
    status: "voided",
  },
  {
    id: "void-5",
    number: "SI-2775",
    customer: "Battersea Brunch House",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(63)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(49)),
    totalGbp: 155.0,
    outstandingGbp: 0,
    status: "voided",
  },
  {
    id: "void-6",
    number: "SI-2769",
    customer: "Islington Ivy Café",
    invoiceDate: formatDDMMMYYYY(mockDaysAgo(70)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(56)),
    totalGbp: 498.8,
    outstandingGbp: 0,
    status: "voided",
  },
];

const LONDON_STREETS = [
  "High Street",
  "Mill Lane",
  "Trafalgar Road",
  "Borough High Street",
  "Coldharbour Lane",
  "King's Road",
  "Upper Street",
  "Mare Street",
] as const;

const PART_PAID_IDS = new Set(["out-4", "out-8", "out-15", "over-6", "over-11"]);
const DISTINCT_SHIPPING_IDS = new Set(["draft-1", "out-1", "over-1"]);

function roundGbp(amount: number) {
  return Math.round(amount * 100) / 100;
}

function contactFor(name: string, index: number) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 22);
  return {
    email: `accounts@${slug || "customer"}.co.uk`,
    phone: `020 ${String(7000 + (index % 2999)).padStart(4, "0")} ${String(1000 + (index % 8999)).padStart(4, "0")}`,
    addressLines: [
      `${12 + (index % 90)} ${LONDON_STREETS[index % LONDON_STREETS.length]}`,
      "London",
      `SE${(index % 16) + 1} ${1 + (index % 9)}${["AA", "AB", "BA", "BB"][index % 4]}`,
    ],
  };
}

function lifecycleFor(item: InvoiceListSeed, index: number): InvoiceLifecycleStatus {
  if (item.status === "drafts") return "draft";
  if (item.status === "paid") return "paid";
  if (item.status === "voided") return "voided";
  if (PART_PAID_IDS.has(item.id)) return "part-paid";
  if (item.status === "overdue") return "overdue";
  return index % 2 === 0 ? "sent" : "viewed";
}

function enrichInvoice(item: InvoiceListSeed, index: number): InvoiceListItem {
  const contact = contactFor(item.customer, index);
  const isPartPaid = PART_PAID_IDS.has(item.id);
  const outstandingGbp = isPartPaid
    ? roundGbp(item.totalGbp * 0.4)
    : item.outstandingGbp;
  const shippingSameAsInvoice = !DISTINCT_SHIPPING_IDS.has(item.id);
  const shippingAddressLines = shippingSameAsInvoice
    ? contact.addressLines
    : [
        `${20 + (index % 40)} Delivery Yard`,
        "London",
        contact.addressLines[2] ?? "SE10 9UW",
      ];
  const digits = item.number.replace(/\D/g, "").slice(-4) || String(1000 + index);
  const isGreenwichDraft = item.id === "draft-1";

  return {
    ...item,
    outstandingGbp,
    reference: `PO-${digits}`,
    lifecycleStatus: lifecycleFor(item, index),
    customerEmail: isGreenwichDraft ? "orders@greenwichdeli.co.uk" : contact.email,
    customerPhone: isGreenwichDraft ? "020 8858 4410" : contact.phone,
    addressLines: isGreenwichDraft
      ? ["88 Trafalgar Road", "London", "SE10 9UW"]
      : contact.addressLines,
    shippingAddressLines: isGreenwichDraft
      ? ["88 Trafalgar Road", "London", "SE10 9UW"]
      : shippingAddressLines,
    shippingSameAsInvoice: isGreenwichDraft ? true : shippingSameAsInvoice,
    detailPath: `/invoices/${item.id}`,
  };
}

export const INVOICE_LIST: InvoiceListItem[] = INVOICE_LIST_SEED.map(enrichInvoice);

export function getInvoicesForTab(
  tabId: InvoiceTabId,
  invoices: readonly InvoiceListItem[] = INVOICE_LIST,
): InvoiceListItem[] {
  return invoices.filter((invoice) => invoice.status === tabId);
}

export function getInvoiceTabCounts(
  invoices: readonly InvoiceListItem[] = INVOICE_LIST,
): Record<InvoiceTabId, number> {
  return {
    drafts: getInvoicesForTab("drafts", invoices).length,
    outstanding: getInvoicesForTab("outstanding", invoices).length,
    overdue: getInvoicesForTab("overdue", invoices).length,
    paid: getInvoicesForTab("paid", invoices).length,
    voided: getInvoicesForTab("voided", invoices).length,
  };
}

export function getInvoiceListItemByNumber(invoiceNumber: string) {
  return INVOICE_LIST.find((invoice) => invoice.number === invoiceNumber);
}

export function resolveInvoiceListItem(
  invoiceKey: string,
  invoices: readonly InvoiceListItem[] = INVOICE_LIST,
) {
  return invoices.find(
    (invoice) => invoice.id === invoiceKey || invoice.number === invoiceKey,
  );
}
