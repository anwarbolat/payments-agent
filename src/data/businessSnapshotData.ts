// MOCK DATA — derived from ROSE_AND_RYE_BUSINESS_HEALTH (daily briefing)

import {
  formatDDMMM,
  formatDDMMMYYYY,
  mockAddDays,
  mockNow,
  MOCK_VAT_DUE_DATE,
} from "../utils/mockDates";
import { ROSE_AND_RYE_BUSINESS_HEALTH } from "./businessHealthData";
import { INVOICE_LIST } from "./invoicesPageData";

export type BusinessSnapshotChartPoint = {
  x: string;
  y: number;
};

export type BusinessSnapshotChartSeries = {
  id: string;
  data: BusinessSnapshotChartPoint[];
};

export type BusinessSnapshotAgeingBar = {
  id: string;
  label: string;
  amount: number;
  variant: "not-due" | "due-1-30" | "due-31-60" | "due-61-plus";
};

export type BusinessSnapshotDueBar = {
  id: string;
  label: string;
  amount: number;
  variant: "overdue" | "next-7" | "next-8-14" | "next-15-30";
};

export type BusinessSnapshotCashInOutMonth = {
  id: string;
  label: string;
  cashIn: number;
  cashOut: number;
};

export type BusinessSnapshotDebtor = {
  id: string;
  name: string;
  amount: number;
  href: string;
};

export type BusinessSnapshotInvoicePayment = {
  id: string;
  number: string;
  contact: string;
  dateReceived: string;
  amount: number;
  href: string;
};

export type BusinessSnapshotAccountWatch = {
  id: string;
  code: string;
  account: string;
  thisMonth: number;
  ytd: number;
  href: string;
};

function parseGbp(value: string): number {
  return Number.parseFloat(value.replace(/[£,]/g, ""));
}

const health = ROSE_AND_RYE_BUSINESS_HEALTH;

const CURRENT_CASH = health.bankAccounts.reduce(
  (total, account) => total + account.balanceValue,
  0,
);

const OVERDUE_RECEIVABLES = parseGbp(health.totalOverdue);
const AR_BUCKET_0_30 =
  health.arAging.find((bucket) => bucket.id === "0-30")?.amountValue ?? 0;
const AR_BUCKET_31_60 =
  health.arAging.find((bucket) => bucket.id === "31-60")?.amountValue ?? 0;
const AR_BUCKET_61_90 =
  health.arAging.find((bucket) => bucket.id === "61-90")?.amountValue ?? 0;
const AR_BUCKET_90_PLUS =
  health.arAging.find((bucket) => bucket.id === "90-plus")?.amountValue ?? 0;

const PAYABLES_DUE_THIS_WEEK = parseGbp(health.totalPayablesDueSoon);
const VAT_DUE = parseGbp(health.vatNetDue);

/**
 * 90-day cash forecast anchored on combined bank cash from the daily briefing.
 * Low point follows VAT and bills due this week from the same brief.
 */
const CASH_FORECAST_POINTS: BusinessSnapshotChartPoint[] = [
  { x: "Now", y: CURRENT_CASH },
  { x: "+15d", y: CURRENT_CASH - VAT_DUE - PAYABLES_DUE_THIS_WEEK },
  { x: "+30d", y: 9_200 },
  { x: "+45d", y: 11_800 },
  { x: "+60d", y: 13_600 },
  { x: "+75d", y: 15_400 },
  { x: "+90d", y: 17_100 },
];

export function forecastPeriodDays(label: string): number {
  if (label === "Now") return 0;
  const match = /^\+(\d+)d$/.exec(label);
  return match ? Number(match[1]) : 0;
}

function forecastDaysFromLabel(label: string): number {
  return forecastPeriodDays(label);
}

const FORECAST_LOW_POINT = CASH_FORECAST_POINTS.reduce((lowest, point) =>
  point.y < lowest.y ? point : lowest,
);

export const BUSINESS_SNAPSHOT_CASH_FORECAST = {
  currentBalance: CASH_FORECAST_POINTS[0].y,
  outlookBalance: CASH_FORECAST_POINTS.at(-1)!.y,
  safetyBuffer: 10_000,
  lowPoint: {
    amount: FORECAST_LOW_POINT.y,
    date: formatDDMMMYYYY(
      mockAddDays(mockNow(), forecastDaysFromLabel(FORECAST_LOW_POINT.x)),
    ),
  },
  drivers: [
    {
      label: `${health.vatPeriodLabel} VAT return`,
      amount: VAT_DUE,
    },
    {
      label: `${health.payablesDueSoon.length} bills due this week`,
      amount: PAYABLES_DUE_THIS_WEEK,
    },
  ],
  driversHref: "/banking",
  series: [
    {
      id: "Projected balance",
      data: CASH_FORECAST_POINTS,
    },
  ] satisfies BusinessSnapshotChartSeries[],
};

/** Six-month bank movement — totals match the Bank Summary report widget reference. */
const CASH_IN_OUT_MONTHS: BusinessSnapshotCashInOutMonth[] = [
  { id: "apr", label: "Apr", cashIn: 1_200, cashOut: 1_800 },
  { id: "may", label: "May", cashIn: 1_800, cashOut: 2_200 },
  { id: "jun", label: "Jun", cashIn: 4_200, cashOut: 4_200 },
  { id: "jul", label: "Jul", cashIn: 6_500, cashOut: 3_800 },
  { id: "aug", label: "Aug", cashIn: 4_500, cashOut: 22_500 },
  { id: "sep", label: "Sep", cashIn: 7_921.17, cashOut: 565.88 },
];

const CASH_IN_OUT_TOTAL_IN = CASH_IN_OUT_MONTHS.reduce((total, month) => total + month.cashIn, 0);
const CASH_IN_OUT_TOTAL_OUT = CASH_IN_OUT_MONTHS.reduce(
  (total, month) => total + month.cashOut,
  0,
);

export const BUSINESS_SNAPSHOT_CASH_IN_OUT = {
  title: "Cash in and out, last 6 months",
  periodLabel: "Last 6 months",
  months: CASH_IN_OUT_MONTHS,
  cashInTotal: CASH_IN_OUT_TOTAL_IN,
  cashOutTotal: CASH_IN_OUT_TOTAL_OUT,
  difference: CASH_IN_OUT_TOTAL_IN - CASH_IN_OUT_TOTAL_OUT,
  reportHref: "/reports",
};

const RECEIVABLES_AGEING: BusinessSnapshotAgeingBar[] = [
  {
    id: "not-due",
    label: "Not due",
    amount: AR_BUCKET_0_30 - OVERDUE_RECEIVABLES,
    variant: "not-due",
  },
  {
    id: "due-1-30",
    label: "1–30",
    amount: OVERDUE_RECEIVABLES,
    variant: "due-1-30",
  },
  {
    id: "due-31-60",
    label: "31–60",
    amount: AR_BUCKET_31_60,
    variant: "due-31-60",
  },
  {
    id: "due-61-plus",
    label: "61+",
    amount: AR_BUCKET_61_90 + AR_BUCKET_90_PLUS,
    variant: "due-61-plus",
  },
];

const PAYMENTS_DUE: BusinessSnapshotDueBar[] = [
  { id: "overdue", label: "Overdue", amount: 0, variant: "overdue" },
  {
    id: "next-7",
    label: "Next 7 days",
    amount: PAYABLES_DUE_THIS_WEEK,
    variant: "next-7",
  },
  { id: "next-8-14", label: "8–14 days", amount: 0, variant: "next-8-14" },
  {
    id: "next-15-30",
    label: "15–30 days",
    amount: VAT_DUE,
    variant: "next-15-30",
  },
];

export const BUSINESS_SNAPSHOT_MONEY_IN = {
  totalReceivables: parseGbp(health.totalReceivable),
  expectedNext30Days: AR_BUCKET_0_30,
  ageing: RECEIVABLES_AGEING,
  topDebtors: [...health.customersToChase]
    .sort((left, right) => parseGbp(right.outstanding) - parseGbp(left.outstanding))
    .map((customer) => ({
      id: customer.id,
      name: customer.customer,
      amount: parseGbp(customer.outstanding),
      href: "/invoices",
    })) satisfies BusinessSnapshotDebtor[],
};

export const BUSINESS_SNAPSHOT_MONEY_OUT = {
  dueIn30Days: PAYMENTS_DUE.reduce((total, bar) => total + bar.amount, 0),
  nextLargeOutgoing: {
    amount: VAT_DUE,
    label: "VAT return",
    dateLabel: formatDDMMM(MOCK_VAT_DUE_DATE),
  },
  dueBuckets: PAYMENTS_DUE,
  reviewHref: "/bills",
};

const RECENT_PAID_INVOICES = INVOICE_LIST.filter(
  (invoice) => invoice.status === "paid" && invoice.paidDate,
).slice(0, 4);

export const BUSINESS_SNAPSHOT_RECENT_PAYMENTS = {
  payments: RECENT_PAID_INVOICES.map((invoice) => ({
    id: invoice.id,
    number: invoice.number,
    contact: invoice.customer,
    dateReceived: invoice.paidDate!.replace(/ \d{4}$/, ""),
    amount: invoice.totalGbp,
    href: invoice.detailPath ?? `/invoices/${invoice.number}`,
  })) satisfies BusinessSnapshotInvoicePayment[],
  viewAllHref: "/invoices?tab=paid",
};

export const BUSINESS_SNAPSHOT_ACCOUNTS_WATCHLIST = {
  accounts: [
    {
      id: "140",
      code: "140",
      account: "Inventory",
      thisMonth: 0,
      ytd: 0,
      href: "/reporting",
    },
    {
      id: "400",
      code: "400",
      account: "Sales",
      thisMonth: 576.65,
      ytd: 35_095.43,
      href: "/reporting",
    },
    {
      id: "600",
      code: "600",
      account: "Advertising",
      thisMonth: 0,
      ytd: 10_453.75,
      href: "/reporting",
    },
    {
      id: "620",
      code: "620",
      account: "Entertainment",
      thisMonth: 0,
      ytd: 53.6,
      href: "/reporting",
    },
  ] satisfies BusinessSnapshotAccountWatch[],
  viewAllHref: "/reporting",
};
