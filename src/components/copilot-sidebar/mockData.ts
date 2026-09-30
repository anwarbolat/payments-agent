// MOCK DATA — replace with real API responses

import {
  formatMonthNameLong,
  formatMonthYearLong,
  formatMonthYearShort,
  formatTodayTime,
  mockSlashedDate,
  MOCK_MONTH,
} from "../../utils/mockDates";

export const WELCOME_PROMPT_OPTIONS = [
  "Show me how my profit has changed over the last 6 months.",
  "How has revenue, costs & profit changed?",
  "Current cash balance",
  "Who owes me money?",
  "Show me unpaid & overdue bills",
  "Show my sales trends",
  "Top expenses this period",
  "Top customers by revenue",
  "This month's profitability",
  "Create a balance sheet summary",
  "Generate a financial overview",
];

const unpaidInvoicesMonth = MOCK_MONTH.twoMonthsAgo;
const unpaidInvoicesMonthLabel = formatMonthYearLong(unpaidInvoicesMonth);
const profitCompareMonth = MOCK_MONTH.lastMonth;
const profitBaselineMonth = MOCK_MONTH.twoMonthsAgo;
const profitCompareMonthLabel = formatMonthYearLong(profitCompareMonth);
const profitBaselineMonthLabel = formatMonthYearLong(profitBaselineMonth);
const profitCompareMonthShort = formatMonthYearShort(profitCompareMonth);
const profitBaselineMonthShort = formatMonthYearShort(profitBaselineMonth);

export const CANVAS_VIEWS = [
  {
    text: `There are 24 invoices from ${unpaidInvoicesMonthLabel} that remain outstanding, totalling £18,420.`,
    cardTitle: `Unpaid invoices for ${unpaidInvoicesMonthLabel}`,
    cardTimestamp: formatTodayTime(16, 49),
    canvasTitle: `Unpaid invoices for ${unpaidInvoicesMonthLabel}`,
    invoices: [
      { id: "SI-101", date: mockSlashedDate(unpaidInvoicesMonth, 2), customer: "Cafe A", total: "£45.00", outstanding: "£45.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-102", date: mockSlashedDate(unpaidInvoicesMonth, 3), customer: "Cafe B", total: "£78.50", outstanding: "£78.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-103", date: mockSlashedDate(unpaidInvoicesMonth, 4), customer: "Cafe C", total: "£92.00", outstanding: "£92.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-482", date: mockSlashedDate(unpaidInvoicesMonth, 5), customer: "Whisk & Whip", total: "£200.50", outstanding: "£200.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-193", date: mockSlashedDate(unpaidInvoicesMonth, 8), customer: "The Cookie Jar", total: "£175.25", outstanding: "£175.25", issued: "Yes", status: "Unpaid" },
      { id: "SI-521", date: mockSlashedDate(unpaidInvoicesMonth, 12), customer: "Savory Sweets", total: "£300.00", outstanding: "£300.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-334", date: mockSlashedDate(unpaidInvoicesMonth, 15), customer: "Culinary Creations", total: "£425.75", outstanding: "£425.75", issued: "Yes", status: "Unpaid" },
    ],
    totalRecords: 24,
  },
  {
    text: `There are 17 out of the 24 unpaid invoices in ${formatMonthNameLong(unpaidInvoicesMonth)} that are over £100, totalling £15,979.`,
    cardTitle: `Unpaid invoices over £100 in ${unpaidInvoicesMonthLabel}`,
    cardTimestamp: formatTodayTime(16, 50),
    canvasTitle: `Unpaid invoices over £100 in ${unpaidInvoicesMonthLabel}`,
    invoices: [
      { id: "SI-482", date: mockSlashedDate(unpaidInvoicesMonth, 5), customer: "Whisk & Whip", total: "£200.50", outstanding: "£200.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-193", date: mockSlashedDate(unpaidInvoicesMonth, 8), customer: "The Cookie Jar", total: "£175.25", outstanding: "£175.25", issued: "Yes", status: "Unpaid" },
      { id: "SI-521", date: mockSlashedDate(unpaidInvoicesMonth, 12), customer: "Savory Sweets", total: "£300.00", outstanding: "£300.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-334", date: mockSlashedDate(unpaidInvoicesMonth, 15), customer: "Culinary Creations", total: "£425.75", outstanding: "£425.75", issued: "Yes", status: "Unpaid" },
      { id: "SI-667", date: mockSlashedDate(unpaidInvoicesMonth, 18), customer: "Bake & Brew", total: "£150.00", outstanding: "£150.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-289", date: mockSlashedDate(unpaidInvoicesMonth, 22), customer: "Sweet Delights", total: "£275.50", outstanding: "£275.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-401", date: mockSlashedDate(unpaidInvoicesMonth, 25), customer: "Flour Power", total: "£189.99", outstanding: "£189.99", issued: "Yes", status: "Unpaid" },
    ],
    totalRecords: 17,
  },
  {
    text: `Profit improved in ${profitCompareMonthLabel} compared to ${profitBaselineMonthLabel}. ${profitBaselineMonthLabel} total profit was £19,300; ${formatMonthNameLong(profitCompareMonth)} was £20,100. Below is a week-by-week comparison in GBP.`,
    cardTitle: "How did my profit change compared to last month?",
    cardTimestamp: formatTodayTime(16, 51),
    canvasTitle: `Profit comparison: ${profitBaselineMonthShort} vs ${profitCompareMonthShort}`,
    profitChartData: [
      {
        id: profitBaselineMonthShort,
        data: [
          { x: "Week 1", y: 4200 },
          { x: "Week 2", y: 4800 },
          { x: "Week 3", y: 5100 },
          { x: "Week 4", y: 5200 },
        ],
      },
      {
        id: profitCompareMonthShort,
        data: [
          { x: "Week 1", y: 4500 },
          { x: "Week 2", y: 4600 },
          { x: "Week 3", y: 5400 },
          { x: "Week 4", y: 5600 },
        ],
      },
    ],
  },
];

export const INSIGHT_CARDS = [
  {
    title: "Check duplicate transactions",
    description: [{ bold: "5", rest: "transactions have been flagged as potential duplicates" }],
    action: "View transactions",
    dismissible: false,
  },
  {
    title: "Check ledger accounts",
    description: [{ bold: "5", rest: "transactions use ledger accounts that are different from usual" }],
    action: "View transactions",
    dismissible: false,
  },
  {
    title: "Near the VAT Flat Rate Limit",
    description: [
      { bold: undefined, rest: "Current turnover is £XX,XXX. Leaving the Flat Rate Scheme is necessary when taxable turnover is more than £XX,XXX" },
    ],
    guidance: "For more information about the VAT Flat Rate Scheme, please consult the gov.uk site.",
    link: { text: "Read HMRC guidance (opens in a new tab)", href: "https://www.gov.uk/vat-flat-rate-scheme" },
    action: "Dismiss",
    dismissible: true,
  },
  {
    title: "Near the VAT Cash Accounting Limit",
    description: [
      { bold: undefined, rest: "Current turnover is £XX,XXX. Cash accounting is no longer available when taxable turnover exceeds £XX,XXX" },
    ],
    guidance: "For more information about VAT Cash Accounting, please consult the gov.uk site.",
    link: { text: "Read HMRC guidance (opens in a new tab)", href: "https://www.gov.uk/vat-cash-accounting-scheme" },
    action: "Dismiss",
    dismissible: true,
  },
];
