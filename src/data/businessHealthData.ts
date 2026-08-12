// MOCK DATA — replace with real API responses

import {
  formatDDMMM,
  formatDDMMMYYYY,
  formatDDMonthYYYY,
  formatDaysLeft,
  formatMonthNameLong,
  mockAddDays,
  mockDaysAgo,
  mockDaysUntil,
  MOCK_MONTH,
  MOCK_VAT_DUE_DATE,
  MOCK_VAT_PERIOD_LABEL,
} from "../utils/mockDates";
import { PRODUCT_SHELL_ORG } from "./productShellNav";
import { BANK_ACCOUNTS, getCombinedBankAccount } from "./bankAccountsData";
import { BANK_REVIEW_PENDING_COUNT } from "./bankReviewWorkflowData";
import { ROSE_AND_RYE_VAT_RETURN } from "./vatReturnData";

/** Matches Copilot ProfitChartSeries shape — kept local to avoid circular imports */
type CashTrendSeries = { id: string; data: { x: string; y: number }[] }[];

/** Daily business brief always uses today's date when viewing the prototype */
export const BUSINESS_HEALTH_BRIEF_DATE = mockDaysAgo(0);

export const BUSINESS_HEALTH_BRIEF_DATE_SHORT = formatDDMMM(BUSINESS_HEALTH_BRIEF_DATE);
export const BUSINESS_HEALTH_BRIEF_DATE_LONG = formatDDMMMYYYY(BUSINESS_HEALTH_BRIEF_DATE);
export const BUSINESS_HEALTH_BRIEFING_TITLE = `${formatDDMonthYYYY(BUSINESS_HEALTH_BRIEF_DATE)} briefing`;

export type BusinessHealthTone = "positive" | "caution" | "neutral";

export type BusinessHealthKpi = {
  id: string;
  label: string;
  value: string;
  hint: string;
  tone: BusinessHealthTone;
};

export type BusinessHealthBankAccount = {
  id: string;
  name: string;
  balance: string;
  /** Numeric balance for chart maths (GBP) */
  balanceValue: number;
  reconciliationStatus: string;
  unreconciledCount: number;
};

export type BusinessHealthAgingBucket = {
  id: string;
  label: string;
  amount: string;
  amountValue: number;
};

export type BusinessHealthChaseCustomer = {
  id: string;
  customer: string;
  invoiceId: string;
  outstanding: string;
  daysOverdue: number;
};

export type BusinessHealthPayable = {
  id: string;
  supplier: string;
  amount: string;
  dueDate: string;
};

export type BusinessHealthRevenueDay = {
  id: string;
  label: string;
  amount: string;
  amountValue: number;
  isToday?: boolean;
};

/**
 * Daily business dashboard for Rose & Rye Bakery Ltd.
 *
 * Arithmetic checks (GBP):
 * - Cash: £18,420.60 + £3,264.18 + (−£1,248.72) = £20,436.06
 * - Incoming to review: 5 + 1 + 1 = 7 (Barclays, Starling, Amex)
 * - Overdue chase: £200.50 + £175.25 + £300.00 = £675.75
 * - Payables this week: £420.00 + £186.40 = £606.40
 * - AR aging: £2,214.25 + £420.00 + £255.75 + £0.00 = £2,890.00
 * - Week sales: £920 + £1,105 + £1,480 + £980 + £1,620 + £1,340 + £1,847.50 = £9,292.50
 * - MTD pace: £18,420.00 − £19,100.00 = −£680.00
 */
export type BusinessHealthDocument = {
  businessName: string;
  briefDate: string;
  briefDateShort: string;
  summary: string;
  kpis: BusinessHealthKpi[];
  bankAccounts: BusinessHealthBankAccount[];
  totalCash: string;
  cashTrend: CashTrendSeries;
  revenueDays: BusinessHealthRevenueDay[];
  /** Sum of revenueDays — shown on “Sales this week” */
  weekTurnover: string;
  todayTurnover: string;
  monthToDateRevenue: string;
  monthToDateTarget: string;
  monthToDateVariance: string;
  monthToDatePaceLabel: string;
  arAging: BusinessHealthAgingBucket[];
  totalReceivable: string;
  customersToChase: BusinessHealthChaseCustomer[];
  totalOverdue: string;
  payablesDueSoon: BusinessHealthPayable[];
  totalPayablesDueSoon: string;
  vatPeriodLabel: string;
  vatStatus: string;
  vatNetDue: string;
  vatDueDate: string;
  /** e.g. "16 days left" — from today until vatDueDate */
  vatDaysLeft: string;
};

const REVENUE_DAYS_RAW = [
  { daysAgo: 6, value: 920 },
  { daysAgo: 5, value: 1105 },
  { daysAgo: 4, value: 1480 },
  { daysAgo: 3, value: 980 },
  { daysAgo: 2, value: 1620 },
  { daysAgo: 1, value: 1340 },
  { daysAgo: 0, value: 1847.5 },
] as const;

function formatGbp(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

function daysAgoLabel(daysAgo: number): string {
  return formatDDMMM(mockDaysAgo(daysAgo));
}

const WEEK_TURNOVER_VALUE = REVENUE_DAYS_RAW.reduce((total, point) => total + point.value, 0);

/** High-level bills due this week — keep summary and canvas total in sync */
const TOTAL_PAYABLES_DUE_SOON = "£606.40";

function buildBusinessHealthBankAccounts(): BusinessHealthBankAccount[] {
  return BANK_ACCOUNTS.map((account) => {
    const unreconciledCount = account.transactions.filter(
      (transaction) => transaction.status === "unprocessed",
    ).length;

    return {
      id: account.id,
      name: account.name,
      balance: formatGbp(account.balance),
      balanceValue: account.balance,
      reconciliationStatus: `Last synced ${account.lastSyncedAt}`,
      unreconciledCount,
    };
  });
}

const BUSINESS_HEALTH_BANK_ACCOUNTS = buildBusinessHealthBankAccounts();
const COMBINED_BANK_ACCOUNT = getCombinedBankAccount();
const TOTAL_CASH_VALUE = COMBINED_BANK_ACCOUNT.balance;
const TOTAL_CASH = formatGbp(TOTAL_CASH_VALUE);

const BUSINESS_HEALTH_CASH_TREND: CashTrendSeries = [
  {
    id: "Cash position",
    data: COMBINED_BANK_ACCOUNT.balanceHistory.map((point, index) => ({
      x: daysAgoLabel(6 - index),
      y: point.balance,
    })),
  },
];

export const ROSE_AND_RYE_BUSINESS_HEALTH: BusinessHealthDocument = {
  businessName: PRODUCT_SHELL_ORG.name,
  briefDate: BUSINESS_HEALTH_BRIEF_DATE_LONG,
  briefDateShort: BUSINESS_HEALTH_BRIEF_DATE_SHORT,
  summary:
    `${BANK_REVIEW_PENDING_COUNT} incoming bank transactions need review across Barclays, Starling, and Amex while combined cash sits at ${TOTAL_CASH}. Three overdue invoices, ${TOTAL_PAYABLES_DUE_SOON} of bills due this week, and the VAT return still need your approval.`,
  kpis: [
    {
      id: "cash",
      label: "Cash position",
      value: TOTAL_CASH,
      hint: "Across 3 connected accounts",
      tone: "positive",
    },
    {
      id: "turnover",
      label: "Today’s turnover",
      value: "£1,847.50",
      hint: "Best day this week",
      tone: "positive",
    },
    {
      id: "overdue",
      label: "Overdue to chase",
      value: "£675.75",
      hint: "3 customer invoices",
      tone: "caution",
    },
    {
      id: "vat",
      label: "VAT to pay",
      value: ROSE_AND_RYE_VAT_RETURN.netVatDue,
      hint: `Due ${ROSE_AND_RYE_VAT_RETURN.dueDate}`,
      tone: "caution",
    },
  ],
  bankAccounts: BUSINESS_HEALTH_BANK_ACCOUNTS,
  totalCash: TOTAL_CASH,
  cashTrend: BUSINESS_HEALTH_CASH_TREND,
  revenueDays: REVENUE_DAYS_RAW.map((point) => ({
    id: `rev-${point.daysAgo}`,
    label: daysAgoLabel(point.daysAgo),
    amount: formatGbp(point.value),
    amountValue: point.value,
    isToday: point.daysAgo === 0,
  })),
  weekTurnover: formatGbp(WEEK_TURNOVER_VALUE),
  todayTurnover: "£1,847.50",
  monthToDateRevenue: "£18,420.00",
  monthToDateTarget: "£19,100.00",
  monthToDateVariance: "−£680.00",
  monthToDatePaceLabel: `Slightly behind ${formatMonthNameLong(MOCK_MONTH.current)} pace`,
  arAging: [
    { id: "0-30", label: "0–30 days", amount: "£2,214.25", amountValue: 2214.25 },
    { id: "31-60", label: "31–60 days", amount: "£420.00", amountValue: 420 },
    { id: "61-90", label: "61–90 days", amount: "£255.75", amountValue: 255.75 },
    { id: "90-plus", label: "90+ days", amount: "£0.00", amountValue: 0 },
  ],
  totalReceivable: "£2,890.00",
  customersToChase: [
    {
      id: "chase-1",
      customer: "Whisk & Whip",
      invoiceId: "SI-482",
      outstanding: "£200.50",
      daysOverdue: 12,
    },
    {
      id: "chase-2",
      customer: "The Cookie Jar",
      invoiceId: "SI-193",
      outstanding: "£175.25",
      daysOverdue: 9,
    },
    {
      id: "chase-3",
      customer: "Savory Sweets",
      invoiceId: "SI-521",
      outstanding: "£300.00",
      daysOverdue: 5,
    },
  ],
  totalOverdue: "£675.75",
  payablesDueSoon: [
    {
      id: "ap-1",
      supplier: "Flour & Grain Co",
      amount: "£420.00",
      dueDate: formatDDMMM(mockAddDays(BUSINESS_HEALTH_BRIEF_DATE, 2)),
    },
    {
      id: "ap-2",
      supplier: "Dairy Direct Ltd",
      amount: "£186.40",
      dueDate: formatDDMMM(mockAddDays(BUSINESS_HEALTH_BRIEF_DATE, 4)),
    },
  ],
  totalPayablesDueSoon: TOTAL_PAYABLES_DUE_SOON,
  vatPeriodLabel: MOCK_VAT_PERIOD_LABEL,
  vatStatus: ROSE_AND_RYE_VAT_RETURN.status,
  vatNetDue: ROSE_AND_RYE_VAT_RETURN.netVatDue,
  vatDueDate: ROSE_AND_RYE_VAT_RETURN.dueDate,
  vatDaysLeft: formatDaysLeft(mockDaysUntil(MOCK_VAT_DUE_DATE)),
};
