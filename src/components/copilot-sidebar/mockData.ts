// MOCK DATA — replace with real API responses

export const WELCOME_PROMPT_OPTIONS = [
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

export const CANVAS_VIEWS = [
  {
    text: "There are 24 invoices from January 2026 that remain outstanding, totalling £18,420.",
    cardTitle: "Unpaid invoices for January 2026",
    cardTimestamp: "Today, 4:49 p.m.",
    canvasTitle: "Unpaid invoices for January 2026",
    invoices: [
      { id: "SI-101", date: "02/01/2026", customer: "Cafe A", total: "£45.00", outstanding: "£45.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-102", date: "03/01/2026", customer: "Cafe B", total: "£78.50", outstanding: "£78.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-103", date: "04/01/2026", customer: "Cafe C", total: "£92.00", outstanding: "£92.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-482", date: "05/01/2026", customer: "Whisk & Whip", total: "£200.50", outstanding: "£200.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-193", date: "08/01/2026", customer: "The Cookie Jar", total: "£175.25", outstanding: "£175.25", issued: "Yes", status: "Unpaid" },
      { id: "SI-521", date: "12/01/2026", customer: "Savory Sweets", total: "£300.00", outstanding: "£300.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-334", date: "15/01/2026", customer: "Culinary Creations", total: "£425.75", outstanding: "£425.75", issued: "Yes", status: "Unpaid" },
    ],
    totalRecords: 24,
  },
  {
    text: "There are 17 out of the 24 unpaid invoices in January that are over £100, totalling £15,979.",
    cardTitle: "Unpaid invoices over £100 in January 2026",
    cardTimestamp: "Today, 4:50 p.m.",
    canvasTitle: "Unpaid invoices over £100 in January 2026",
    invoices: [
      { id: "SI-482", date: "05/01/2026", customer: "Whisk & Whip", total: "£200.50", outstanding: "£200.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-193", date: "08/01/2026", customer: "The Cookie Jar", total: "£175.25", outstanding: "£175.25", issued: "Yes", status: "Unpaid" },
      { id: "SI-521", date: "12/01/2026", customer: "Savory Sweets", total: "£300.00", outstanding: "£300.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-334", date: "15/01/2026", customer: "Culinary Creations", total: "£425.75", outstanding: "£425.75", issued: "Yes", status: "Unpaid" },
      { id: "SI-667", date: "18/01/2026", customer: "Bake & Brew", total: "£150.00", outstanding: "£150.00", issued: "Yes", status: "Unpaid" },
      { id: "SI-289", date: "22/01/2026", customer: "Sweet Delights", total: "£275.50", outstanding: "£275.50", issued: "Yes", status: "Unpaid" },
      { id: "SI-401", date: "25/01/2026", customer: "Flour Power", total: "£189.99", outstanding: "£189.99", issued: "Yes", status: "Unpaid" },
    ],
    totalRecords: 17,
  },
  {
    text: "Profit improved in February 2026 compared to January. January total profit was £19,300; February was £20,100. Below is a week-by-week comparison in GBP.",
    cardTitle: "How did my profit change compared to last month?",
    cardTimestamp: "Today, 4:51 p.m.",
    canvasTitle: "Profit comparison: January vs February 2026",
    profitChartData: [
      {
        id: "Jan 2026",
        data: [
          { x: "Week 1", y: 4200 },
          { x: "Week 2", y: 4800 },
          { x: "Week 3", y: 5100 },
          { x: "Week 4", y: 5200 },
        ],
      },
      {
        id: "Feb 2026",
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
