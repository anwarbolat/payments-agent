// MOCK DATA — replace with real API responses

/**
 * Hardcoded 6-month profit trend for the Copilot walkthrough.
 * Totals are intentional: Apr £5,200 → Sep £8,400 (~62%), with a June dip
 * and a £1,000 Aug → Sep jump called out in the insight copy.
 */
export const PROFIT_TREND_USER_PROMPT =
  "Show me how my profit has changed over the last 6 months.";

export const PROFIT_TREND_WHY_PROMPT = "Why did my profit increase?";

export const PROFIT_TREND_CUSTOMERS_PROMPT =
  "Show me which customers contributed most";

export type ProfitTrendPoint = {
  month: string;
  profit: number;
};

export const MOCK_PROFIT_DATA: ProfitTrendPoint[] = [
  { month: "Apr", profit: 5200 },
  { month: "May", profit: 6100 },
  { month: "Jun", profit: 5800 },
  { month: "Jul", profit: 6700 },
  { month: "Aug", profit: 7400 },
  { month: "Sep", profit: 8400 },
];

/** Nivo series shape shared with other Copilot charts. */
export const MOCK_PROFIT_CHART_SERIES = [
  {
    id: "Profit",
    data: MOCK_PROFIT_DATA.map((point) => ({
      x: point.month,
      y: point.profit,
    })),
  },
] as const;

/** Data providers shown under the profit-trend chart (display only). */
export const PROFIT_TREND_SOURCES = [
  {
    id: "sage",
    name: "Sage Accounting",
    logoDomain: "sage.com",
  },
  {
    id: "barclays",
    name: "Barclays",
    logoDomain: "barclays.co.uk",
  },
  {
    id: "starling",
    name: "Starling",
    logoDomain: "starlingbank.com",
  },
] as const;

export type ProfitTrendVariant = "initial" | "follow-up";

export type ProfitTrendPayload = {
  variant: ProfitTrendVariant;
};

export const MOCK_INITIAL_RESPONSE = {
  headline: "Your profit has increased over the last 6 months.",
  body: [
    { type: "text", text: "You made " },
    { type: "strong", text: "£8,400 profit in September" },
    { type: "text", text: ", up from " },
    { type: "strong", text: "£5,200 in April" },
    { type: "text", text: ", an increase of around " },
    { type: "strong", text: "62%" },
    { type: "text", text: "." },
  ],
  dipNote:
    "Profit dipped slightly in June, but has grown consistently over the last three months.",
  chartTitle: "Profit over the last 6 months",
  insightTitle: "What changed?",
  insightBody: [
    { type: "text", text: "Your strongest growth was between August and September, when profit increased by " },
    { type: "strong", text: "£1,000" },
    { type: "text", text: ". September was also your most profitable month in this period." },
  ],
  followUpTitle: "Want to understand why?",
  followUpBody: "I can break down what changed in your income and expenses.",
} as const;

export const MOCK_FOLLOW_UP_RESPONSE = {
  headline: "Higher income was the main driver of your profit growth.",
  intro: "Between April and September:",
  summaryBullets: [
    [
      { type: "text", text: "Income increased from " },
      { type: "strong", text: "£18,900 to £23,600" },
    ],
    [
      { type: "text", text: "Expenses increased from " },
      { type: "strong", text: "£13,700 to £15,200" },
    ],
    [
      { type: "text", text: "This resulted in profit increasing from " },
      { type: "strong", text: "£5,200 to £8,400" },
    ],
  ],
  biggestChangesTitle: "Biggest changes",
  biggestChanges: [
    [
      { type: "text", text: "Sales income: " },
      { type: "strong", text: "+£4,100" },
    ],
    [
      { type: "text", text: "Operating expenses: " },
      { type: "strong", text: "+£900" },
    ],
    [
      { type: "text", text: "Software and subscriptions: " },
      { type: "strong", text: "+£300" },
    ],
  ],
} as const;

/** Formats axis ticks like £5.2k while tooltips use full GBP. */
export function formatProfitAxisValue(value: number): string {
  const thousands = value / 1000;
  const rounded =
    Number.isInteger(thousands) ? String(thousands) : thousands.toFixed(1);
  return `£${rounded}k`;
}

export function formatProfitExact(value: number): string {
  return `£${value.toLocaleString("en-GB")}`;
}
