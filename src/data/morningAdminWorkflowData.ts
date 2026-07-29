// MOCK DATA — replace with real API responses

import type { InvoiceRow } from "../components/copilot-sidebar/types";
import { ROSE_AND_RYE_BUSINESS_HEALTH } from "./businessHealthData";
import { mockSlashedDate, MOCK_MONTH } from "../utils/mockDates";

/** Five Barclays lines waiting on match details in the morning bookkeeping workflow */
export const MORNING_ADMIN_UNMATCHED_BANK_LINES: InvoiceRow[] = [
  {
    id: "TX-77291",
    date: mockSlashedDate(MOCK_MONTH.current, 24),
    customer: "Stripe payout · Rose & Rye tills",
    total: "£1,847.50",
    outstanding: "Needs sales batch",
    issued: "—",
    status: "Unmatched",
  },
  {
    id: "TX-77304",
    date: mockSlashedDate(MOCK_MONTH.current, 25),
    customer: "Flour & Grain Co",
    total: "£420.00",
    outstanding: "Needs purchase ref",
    issued: "—",
    status: "Unmatched",
  },
  {
    id: "TX-77318",
    date: mockSlashedDate(MOCK_MONTH.current, 25),
    customer: "HMRC VAT charge",
    total: "£186.40",
    outstanding: "Needs tax ledger",
    issued: "—",
    status: "Unmatched",
  },
  {
    id: "TX-77329",
    date: mockSlashedDate(MOCK_MONTH.current, 26),
    customer: "Dairy Fresh Ltd",
    total: "£156.75",
    outstanding: "Needs purchase ref",
    issued: "—",
    status: "Unmatched",
  },
  {
    id: "TX-77341",
    date: mockSlashedDate(MOCK_MONTH.current, 26),
    customer: "Whisk & Whip Cafe",
    total: "£312.00",
    outstanding: "Needs invoice match",
    issued: "—",
    status: "Unmatched",
  },
];

/** Overdue sales invoices — reminders already sent in the seeded thread */
export function buildMorningAdminOverdueInvoiceRows(): InvoiceRow[] {
  return ROSE_AND_RYE_BUSINESS_HEALTH.customersToChase.map((row) => ({
    id: row.invoiceId,
    date: mockSlashedDate(MOCK_MONTH.lastMonth, 12),
    customer: row.customer,
    total: row.outstanding,
    outstanding: row.outstanding,
    issued: "Yes",
    status: "Reminder sent",
    daysOverdue: row.daysOverdue,
  }));
}

export const MORNING_ADMIN_OVERDUE_INVOICE_COUNT =
  ROSE_AND_RYE_BUSINESS_HEALTH.customersToChase.length;

export const MORNING_ADMIN_OVERDUE_INVOICE_TOTAL =
  ROSE_AND_RYE_BUSINESS_HEALTH.totalOverdue;

/** Purchase receipts waiting on expense categories in the morning bookkeeping workflow */
export const MORNING_ADMIN_PURCHASE_RECEIPTS: InvoiceRow[] = [
  {
    id: "RCP-4412",
    date: mockSlashedDate(MOCK_MONTH.current, 22),
    customer: "Flour & Grain Co",
    total: "£94.80",
    outstanding: "Suggest: Cost of goods",
    issued: "—",
    status: "Uncoded",
  },
  {
    id: "RCP-4418",
    date: mockSlashedDate(MOCK_MONTH.current, 23),
    customer: "Dairy Fresh Ltd",
    total: "£62.40",
    outstanding: "Suggest: Cost of goods",
    issued: "—",
    status: "Uncoded",
  },
  {
    id: "RCP-4425",
    date: mockSlashedDate(MOCK_MONTH.current, 24),
    customer: "Pack & Wrap Supplies",
    total: "£38.50",
    outstanding: "Suggest: Packaging",
    issued: "—",
    status: "Uncoded",
  },
  {
    id: "RCP-4431",
    date: mockSlashedDate(MOCK_MONTH.current, 25),
    customer: "City Office Direct",
    total: "£24.99",
    outstanding: "Suggest: Office expenses",
    issued: "—",
    status: "Uncoded",
  },
];

export const MORNING_ADMIN_PURCHASE_RECEIPT_COUNT = MORNING_ADMIN_PURCHASE_RECEIPTS.length;
