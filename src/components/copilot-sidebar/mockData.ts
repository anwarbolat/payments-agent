// MOCK DATA — replace with real API responses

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
