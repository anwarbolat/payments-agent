// MOCK DATA — replace with real sole-trader transaction API responses (card view ported from sole-trader-updates).

import { formatClockTime, mockNow, MONTH_NAMES_SHORT } from "../utils/mockDates";

export type TransactionStatus = "draft" | "completed";

export type Transaction = {
  id: string;
  /** Single-line merchant/payer description, as it would appear on a bank statement. */
  description: string;
  date: string;
  amount: number;
  status: TransactionStatus;
  /** Connected account the transaction landed in — matches the Banking nav's connected accounts. */
  account: string;
  /**
   * Circular avatar shown against the transaction. Recognised merchants
   * (Toolstation, Screwfix) get a branded mark; everything else falls back
   * to initials, same as a person/company with no known logo.
   */
  avatar: {
    label: string;
    background: string;
    /** True for a recognised merchant mark, false for a plain-initials fallback. */
    isLogo?: boolean;
    /** Real merchant logo — shown instead of the label/background when set. */
    logoSrc?: string;
  };
  /** Shown as a pill under the account name — a refund (either direction) or an internal transfer. */
  pill?: "Refund" | "Transfer";
  /** Shown as a grey outline pill next to the description. */
  paymentMethod?: "Bank transfer" | "Card" | "Direct debit";
  /** Pre-set category value — matches an entry in MONEY_IN_CATEGORIES or MONEY_OUT_CATEGORIES. */
  category: string;
  /** True when the category above was set by Copilot rather than the user — shown with a sparkle. */
  categorySetByAI?: boolean;
  /** Number of files already attached — shown as a count badge next to "Attach". */
  attachmentCount?: number;
  /**
   * Set when the transaction is already split across multiple categories —
   * the single category dropdown doesn't apply, so it's omitted entirely
   * and "Split" instead shows this count as a badge.
   */
  splitCount?: number;
  /**
   * Portion of the total that isn't tax-deductible (e.g. the client share
   * of a business entertainment bill) — shown as a sub-total under the
   * main amount rather than changing it.
   */
  disallowableAmount?: number;
};

// Neutral rotation for initials-only avatars — reuses the app's own wash colours.
const AVATAR_VIOLET = "#6C41F2";
const AVATAR_TEAL = "#00B4AA";
const AVATAR_GREEN = "#13A038";

// Approximate brand colours for the two recognised merchants (illustrative, not exact).
const TOOLSTATION_ORANGE = "#F5821F";
const SCREWFIX_BLUE = "#0057B8";

export type ConnectedBank = {
  id: string;
  name: string;
  /** LogoKit institution domain — same as Banking (`bankAccountsData`). */
  institutionDomain: string;
  /** Feed health. "action-needed" covers expired consent, re-auth, and the
      like — anything where transactions have stopped arriving. */
  connection: "connected" | "action-needed";
};

export type TransactionCategory = {
  value: string;
  label: string;
  description: string;
};

/** Category options for money in (credit) transactions — HMRC self-employment income categories. */
export const MONEY_IN_CATEGORIES: TransactionCategory[] = [
  {
    value: "non-business-money-in",
    label: "Non-business money in",
    description: "Items that are not earnings of this business",
  },
  {
    value: "turnover",
    label: "Turnover",
    description: "Income from the sale of goods or services.",
  },
  {
    value: "other-business-money-in",
    label: "Other business money in",
    description: "Any other business income not included in turnover.",
  },
  {
    value: "grants-and-funding",
    label: "Grants and funding",
    description: "Grants or payments received to support this business.",
  },
  {
    value: "sale-of-assets",
    label: "Sale of assets",
    description: "Sale of assets such as machinery, equipment, and business vehicles.",
  },
];

/** Category options for money out (debit) transactions — HMRC self-employment expense categories. */
export const MONEY_OUT_CATEGORIES: TransactionCategory[] = [
  {
    value: "non-business-money-out",
    label: "Non-business money out",
    description:
      "Items that are not expenses of this business. For example, a computer for only personal use.",
  },
  {
    value: "accountancy-professional-fees",
    label: "Accountancy and other professional fees",
    description:
      "Fees paid to professionals such as accountants, solicitors, surveyors and architects.",
  },
  {
    value: "advertising-and-marketing",
    label: "Advertising and marketing",
    description:
      "Advertising such as cost of adverts in newspapers, magazines or mailshots and website costs.",
  },
  {
    value: "bank-credit-card-finance-costs",
    label: "Bank, credit card and other finance costs",
    description:
      "Charges such as fees for overdrafts and credit cards, hire purchase interest and payments on leases.",
  },
  {
    value: "business-entertainment",
    label: "Business entertainment",
    description: "Cost of entertaining clients, suppliers and customers, or hospitality at events.",
  },
  {
    value: "computer-equipment-and-software",
    label: "Computer equipment and software",
    description:
      "Computer equipment and software used for this business. For example, laptops, printers, headsets, software and license costs.",
  },
  {
    value: "goods-materials-cost-of-sales",
    label: "Goods, materials and other costs of sales",
    description: "Cost of goods that you're going to sell or use in providing a service.",
  },
  {
    value: "hotel-and-accommodation",
    label: "Hotel and accommodation",
    description: "Hotel room and accommodation costs.",
  },
  {
    value: "interest-charged-on-loans",
    label: "Interest charged on loans",
    description: "Interest charged on bank and business loans.",
  },
  {
    value: "office-equipment-rental",
    label: "Office equipment rental",
    description: "Cost of renting office equipment.",
  },
  {
    value: "office-stationery",
    label: "Office stationery",
    description:
      "Cost of stationery used for this business. For example, printed business cards, letterheads, envelopes, paper, pens and other stationery items.",
  },
  {
    value: "other-business-expenses",
    label: "Other business expenses",
    description:
      "Other business expenses not included elsewhere. For example, office refreshments, trade journals, and safety clothing or branded staff uniforms.",
  },
  {
    value: "construction-industry-subcontractors",
    label: "Payments to construction industry subcontractors",
    description: "Payments to subcontractors or any person or company for any type of construction work.",
  },
  {
    value: "phone-and-internet",
    label: "Phone and internet",
    description: "Phone, mobile, and internet costs.",
  },
  {
    value: "postage",
    label: "Postage",
    description: "Postage and shipping costs.",
  },
  {
    value: "property-equipment-repairs-renewals",
    label: "Property and equipment repairs and renewals",
    description: "Costs of repairs, maintenance and renewals of property and equipment.",
  },
  {
    value: "rent-rates-and-insurance",
    label: "Rent, rates and insurance",
    description: "Rent and rates for business premises, property insurance and security.",
  },
  {
    value: "staff-training-and-other-costs",
    label: "Staff training and other costs",
    description: "Training for staff or employees and other staff costs such as agency fees.",
  },
  {
    value: "staff-wages-and-salaries",
    label: "Staff wages and salaries",
    description:
      "Wages, salaries, bonuses, pensions and benefits for staff or employees. Employers' National Insurance contributions.",
  },
  {
    value: "subscriptions-and-memberships",
    label: "Subscriptions and memberships",
    description: "Professional fees and subscription costs.",
  },
  {
    value: "travel-expenses",
    label: "Travel expenses",
    description: "Travel expenses such as train, bus, air, and taxi fares.",
  },
  {
    value: "utilities",
    label: "Utilities",
    description: "Utility costs such as light, heat, power, and water.",
  },
  {
    value: "vehicle-other-costs",
    label: "Vehicle - other costs",
    description: "Car or van licence fees and other costs such as AA or RAC membership.",
  },
  {
    value: "vehicle-fuel",
    label: "Vehicle fuel",
    description: "Car or van fuel costs.",
  },
  {
    value: "vehicle-insurance",
    label: "Vehicle insurance",
    description: "Car or van insurance costs.",
  },
  {
    value: "vehicle-leasing",
    label: "Vehicle leasing",
    description: "Car or van lease payments or hire charges.",
  },
  {
    value: "vehicle-maintenance",
    label: "Vehicle maintenance",
    description: "Car or van repairs and servicing costs.",
  },
];

/**
 * Moving money between the business's own accounts isn't income or
 * expenditure at all, so it sits outside both HMRC category lists — a
 * transfer only ever has this one category, and the select is rendered
 * read-only (see isTransfer in TransactionsPage) rather than offering a
 * choice there's nothing to choose from.
 */
export const TRANSFER_CATEGORY: TransactionCategory = {
  value: "bank-credit-card-cash-transfer",
  label: "Bank, credit card or cash transfer",
  description: "Money moved between your own accounts — not business income or expenditure.",
};

/**
 * Which category list applies to a transaction. Transfers get their own
 * single fixed category (above). Otherwise it's just the transaction's own
 * direction (credit → money in, debit → money out) — except a refund
 * reverses an earlier transaction, so it takes the *other* direction's
 * category list: a negative refund (money paid back out) is refunding
 * income, so it's still categorised as money in; a positive refund (money
 * received back) is refunding an expense, so it's money out.
 */
export function getCategoryOptions(transaction: Transaction) {
  if (transaction.pill === "Transfer") return [TRANSFER_CATEGORY];
  const isCredit = transaction.amount > 0;
  const isRefund = transaction.pill === "Refund";
  return isCredit !== isRefund ? MONEY_IN_CATEGORIES : MONEY_OUT_CATEGORIES;
}

/** MOCK — when a healthy feed last pulled. Fixed rather than read off the
    clock so the panel reads the same on every render. */
export const TRANSACTIONS_LAST_SYNCED = `today, ${formatClockTime(9, 15)}`;

/** Timestamp for a feed that has just been reconnected — reads off the real
    clock so the prototype shows a fresh, believable "just now" value. */
export function formatSyncedNow() {
  const now = mockNow();
  return `today, ${formatClockTime(now.getHours(), now.getMinutes())}`;
}

/**
 * Mock transaction dates are generated relative to today rather than fixed, so
 * the list always falls inside the current month. With hardcoded August dates
 * the page came up empty from 1 September, because the default "This month"
 * range genuinely filters and matched nothing.
 *
 * The argument is how many days before the newest transaction this one sits.
 * The newest lands on today, and the spread is compressed if the month hasn't
 * run long enough yet — so early in the month the transactions bunch up rather
 * than spilling into last month or landing in the future.
 */
const TRANSACTION_DATE_SPAN = 14;

const LONG_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function mockTransactionDate(daysBeforeLatest: number): string {
  const now = mockNow();
  const available = Math.max(0, now.getDate() - 1);
  const scale = Math.min(1, available / TRANSACTION_DATE_SPAN);
  const day = Math.max(1, now.getDate() - Math.round(daysBeforeLatest * scale));
  return LONG_DATE.format(new Date(now.getFullYear(), now.getMonth(), day));
}

/** Connected accounts shown as avatars on the Transactions page. */
export const CONNECTED_BANKS: ConnectedBank[] = [
  {
    id: "barclays",
    name: "Barclays Business Current",
    institutionDomain: "barclays.co.uk",
    connection: "connected",
  },
  {
    id: "starling",
    name: "Starling Business",
    institutionDomain: "starlingbank.com",
    connection: "connected",
  },
  {
    id: "amex",
    name: "American Express",
    institutionDomain: "americanexpress.com",
    connection: "action-needed",
  },
];

/**
 * Sample bank feed for a sole trader selling, installing, and maintaining
 * domestic energy installations — solar PV, battery storage, and other
 * green/sustainable retrofits.
 */
export const TRANSACTIONS: Transaction[] = [
  {
    id: "txn-1",
    description: "TH Holloway",
    date: mockTransactionDate(0),
    amount: 4850,
    status: "completed",
    account: "Barclays Business Current",
    avatar: { label: "TH", background: AVATAR_VIOLET },
    category: "turnover",
    categorySetByAI: true,
    paymentMethod: "Bank transfer",
  },
  {
    id: "txn-2",
    description: "Toolstation Wallsend 826*GB",
    date: mockTransactionDate(1),
    amount: -2340.6,
    status: "completed",
    account: "Barclays Business Current",
    avatar: { label: "SL", background: AVATAR_TEAL },
    category: "goods-materials-cost-of-sales",
    categorySetByAI: true,
    attachmentCount: 1,
    paymentMethod: "Card",
  },
  {
    id: "txn-5",
    description: "BGC OFGEM E-SERVE BUS GRANT",
    date: mockTransactionDate(3),
    amount: 142.3,
    status: "completed",
    account: "Starling Business",
    avatar: { label: "OS", background: AVATAR_TEAL },
    category: "other-business-money-in",
    categorySetByAI: true,
  },
  {
    id: "txn-7",
    description: "SUMUP*J&S Ashworth",
    date: mockTransactionDate(5),
    amount: 1500,
    status: "completed",
    account: "Starling Business",
    avatar: { label: "JA", background: AVATAR_VIOLET },
    category: "turnover",
    categorySetByAI: false,
  },
  {
    id: "txn-9",
    description: "Toolstation Ltd",
    date: mockTransactionDate(7),
    amount: -38.75,
    status: "completed",
    account: "American Express",
    avatar: { label: "TS", background: TOOLSTATION_ORANGE, isLogo: true, logoSrc: "/logos/toolstation.jpeg" },
    category: "goods-materials-cost-of-sales",
    categorySetByAI: true,
    attachmentCount: 2,
  },
  {
    id: "txn-10",
    description: "WWW.SCREWFIX.COM YEOVIL GB",
    date: mockTransactionDate(9),
    amount: -56.2,
    status: "completed",
    account: "American Express",
    avatar: { label: "SF", background: SCREWFIX_BLUE, isLogo: true, logoSrc: "/logos/screwfix.jpeg" },
    category: "goods-materials-cost-of-sales",
    categorySetByAI: true,
    splitCount: 3,
  },
  {
    id: "txn-12",
    description: "M Sanders SI-5513",
    date: mockTransactionDate(0),
    amount: -85,
    status: "completed",
    account: "Barclays Business Current",
    avatar: { label: "MS", background: AVATAR_VIOLET },
    pill: "Refund",
    category: "turnover",
    categorySetByAI: true,
    paymentMethod: "Bank transfer",
  },
  {
    id: "txn-20",
    description: "PRINTED WORKWEAR CO",
    date: mockTransactionDate(0),
    amount: -184,
    status: "completed",
    account: "Barclays Business Current",
    avatar: { label: "PW", background: AVATAR_TEAL },
    category: "other-business-expenses",
    categorySetByAI: true,
    paymentMethod: "Card",
  },
  {
    id: "txn-15",
    description: "HISCOX INSURANCE REF PL/88291744",
    date: mockTransactionDate(0),
    amount: -42,
    status: "completed",
    account: "Barclays Business Current",
    avatar: { label: "HI", background: AVATAR_GREEN },
    category: "rent-rates-and-insurance",
    categorySetByAI: true,
    paymentMethod: "Direct debit",
  },
  {
    id: "txn-16",
    description: "Toolstation Ltd",
    date: mockTransactionDate(10),
    amount: 18.5,
    status: "completed",
    account: "American Express",
    avatar: { label: "TS", background: TOOLSTATION_ORANGE, isLogo: true, logoSrc: "/logos/toolstation.jpeg" },
    pill: "Refund",
    category: "goods-materials-cost-of-sales",
    categorySetByAI: true,
  },
  {
    id: "txn-17",
    description: "Transfer to Starling Business",
    date: mockTransactionDate(10),
    amount: -1000,
    status: "completed",
    account: "Barclays Business Current",
    avatar: { label: "TR", background: AVATAR_TEAL },
    pill: "Transfer",
    category: "bank-credit-card-cash-transfer",
    categorySetByAI: false,
  },
  {
    id: "txn-18",
    description: "The Ivy Restaurant",
    date: mockTransactionDate(14),
    amount: -240,
    status: "completed",
    account: "Barclays Business Current",
    avatar: { label: "IV", background: AVATAR_VIOLET },
    category: "business-entertainment",
    categorySetByAI: false,
    // Client entertainment isn't tax-deductible — only the staff share of
    // this bill (£90) is allowable, so £150 shows as the disallowable
    // sub-total under the £240 total. Split across two categories (staff
    // vs client entertainment), so there's no single category to show.
    disallowableAmount: -150,
    splitCount: 2,
  },
];

/**
 * PROTOTYPE: the five Completed transactions Copilot categorised this week —
 * what “Review transactions” on the Business feed opens. Keep in sync with
 * BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT.
 */
export const COPILOT_REVIEWED_THIS_WEEK_TRANSACTION_IDS = [
  "txn-1",
  "txn-2",
  "txn-5",
  "txn-12",
  "txn-20",
] as const;

export const COPILOT_WEEK_REVIEW_QUERY_VALUE = "copilot-week";

const COPILOT_REVIEWED_THIS_WEEK_ID_SET = new Set<string>(
  COPILOT_REVIEWED_THIS_WEEK_TRANSACTION_IDS,
);

export function isCopilotReviewedThisWeekTransaction(transactionId: string) {
  return COPILOT_REVIEWED_THIS_WEEK_ID_SET.has(transactionId);
}

export function formatTransactionAmount(amount: number) {
  const formatted = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Math.abs(amount));

  if (amount < 0) return `−${formatted}`;
  if (amount > 0) return `+${formatted}`;
  return formatted;
}

/** Plain currency formatting, no +/− sign — for sub-totals like the
    disallowable amount, which read as "£150 of this", not a debit/credit. */
export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Math.abs(amount));
}

/** Timestamp for a transaction's "D MMM YYYY" date string, for sorting/grouping. */
export function transactionDateValue(date: string) {
  return new Date(date).getTime();
}

export type DateRangeBounds = { start: Date | null; end: Date | null };

export type DateRangeOption = {
  value: string;
  text: string;
  /** Draws a separator rule above this option, opening a new group. */
  startsGroup?: boolean;
};

export type CustomDateRange = { from: Date | null; to: Date | null };

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
const endOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

/** Monday-start week containing `date`. */
function startOfWeek(date: Date) {
  const result = startOfDay(date);
  const mondayIndex = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - mondayIndex);
  return result;
}

export type YearMode = "tax-year" | "calendar-year";

/** The calendar year the current UK tax year began in — tax years run 1 Apr
    to 31 Mar here, so Jan–Mar belongs to the year before. */
function taxYearStartYear(reference: Date) {
  return reference.getMonth() >= 3 ? reference.getFullYear() : reference.getFullYear() - 1;
}

/**
 * Quarter 1–4 for the year containing `reference`.
 *
 * Tax year:      Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar (next year).
 * Calendar year: Q1 Jan–Mar, Q2 Apr–Jun, Q3 Jul–Sep, Q4 Oct–Dec.
 *
 * Both are expressed as an offset from the year's first month, so the only
 * difference is where that year starts (April vs January).
 */
function quarterBounds(
  quarter: number,
  reference: Date,
  yearMode: YearMode,
): DateRangeBounds {
  const taxYear = yearMode === "tax-year";
  const baseYear = taxYear ? taxYearStartYear(reference) : reference.getFullYear();
  const firstMonth = (taxYear ? 3 : 0) + (quarter - 1) * 3;
  const start = new Date(baseYear, firstMonth, 1);
  const end = new Date(baseYear, firstMonth + 3, 0);
  return { start: startOfDay(start), end: endOfDay(end) };
}

/** Rolling window of `days` ending today, inclusive of today. */
function rollingDays(days: number, reference: Date): DateRangeBounds {
  const start = new Date(reference);
  start.setDate(start.getDate() - (days - 1));
  return { start: startOfDay(start), end: endOfDay(reference) };
}

export type DateRangeOptionsInput = {
  reference?: Date;
  custom?: CustomDateRange;
  yearMode?: YearMode;
};

export function getDateRangeBounds(
  range: string,
  { reference = mockNow(), custom, yearMode = "tax-year" }: DateRangeOptionsInput = {},
): DateRangeBounds {
  switch (range) {
    case "today":
      return { start: startOfDay(reference), end: endOfDay(reference) };
    case "this-week":
    case "last-week": {
      const start = startOfWeek(reference);
      if (range === "last-week") start.setDate(start.getDate() - 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return { start, end: endOfDay(end) };
    }
    case "this-month":
      return {
        start: startOfDay(new Date(reference.getFullYear(), reference.getMonth(), 1)),
        end: endOfDay(new Date(reference.getFullYear(), reference.getMonth() + 1, 0)),
      };
    case "last-month":
      return {
        start: startOfDay(new Date(reference.getFullYear(), reference.getMonth() - 1, 1)),
        end: endOfDay(new Date(reference.getFullYear(), reference.getMonth(), 0)),
      };
    case "quarter-1":
    case "quarter-2":
    case "quarter-3":
    case "quarter-4":
      return quarterBounds(Number(range.slice(-1)), reference, yearMode);
    case "last-90":
      return rollingDays(90, reference);
    case "last-365":
      return rollingDays(365, reference);
    case "custom":
      return {
        start: custom?.from ? startOfDay(custom.from) : null,
        end: custom?.to ? endOfDay(custom.to) : null,
      };
    default:
      return { start: null, end: null };
  }
}

/* Intl's en-GB "short" month renders September as "Sept", which is a
   character wider than every other month and makes the dropdown labels ragged
   — use the app's own three-letter month names instead. */
const shortMonth = (date: Date) => MONTH_NAMES_SHORT[date.getMonth()];

/** Compact range for a dropdown label: "26 Aug", "21 - 27 Sep", "28 Sep - 4 Oct".
    Cross-year ranges include both years. */
export function formatShortRange(start: Date, end: Date) {
  const sameMonth =
    start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();
  const sameYear = start.getFullYear() === end.getFullYear();

  if (sameMonth && start.getDate() === end.getDate()) {
    return `${start.getDate()} ${shortMonth(start)}`;
  }
  if (sameMonth) {
    return `${start.getDate()} - ${end.getDate()} ${shortMonth(end)}`;
  }
  if (sameYear) {
    return `${start.getDate()} ${shortMonth(start)} - ${end.getDate()} ${shortMonth(end)}`;
  }
  return `${start.getDate()} ${shortMonth(start)} ${start.getFullYear()} - ${end.getDate()} ${shortMonth(end)} ${end.getFullYear()}`;
}

/** Whole months read as "Sep 2026"; other spans use formatShortRange. */
export function formatPeriodExample(start: Date, end: Date) {
  const isFullMonth =
    start.getDate() === 1 &&
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear() &&
    end.getDate() === new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate();

  if (isFullMonth) {
    return `${shortMonth(start)} ${start.getFullYear()}`;
  }
  return formatShortRange(start, end);
}

/** Tax/calendar quarters: "Apr - Jun 2026". */
export function formatQuarterExample(start: Date, end: Date) {
  if (start.getFullYear() === end.getFullYear()) {
    return `${shortMonth(start)} - ${shortMonth(end)} ${end.getFullYear()}`;
  }
  return `${shortMonth(start)} ${start.getFullYear()} - ${shortMonth(end)} ${end.getFullYear()}`;
}

/** Toolbar/sidebar date-range options, with the example dates resolved
    against `reference` so the labels stay correct as time passes. */
export function buildDateRangeOptions(
  reference: Date = mockNow(),
  yearMode: YearMode = "tax-year",
): DateRangeOption[] {
  const example = (value: string) => {
    const { start, end } = getDateRangeBounds(value, { reference, yearMode });
    if (!start || !end) return "";
    if (value === "this-month" || value === "last-month") {
      return `: ${formatPeriodExample(start, end)}`;
    }
    return `: ${formatShortRange(start, end)}`;
  };

  // Keep this list short and flat — Carbon sizes the popover from item count,
  // and separator margins on options clip the last visible row mid-line.
  return [
    { value: "today", text: `Today${example("today")}` },
    { value: "this-week", text: `This week${example("this-week")}` },
    { value: "last-week", text: `Last week${example("last-week")}` },
    { value: "this-month", text: `This month${example("this-month")}` },
    { value: "last-month", text: `Last month${example("last-month")}` },
    { value: "last-90", text: "Last 90 days" },
    { value: "custom", text: "Custom date range" },
  ];
}

export function isTransactionInRange(transaction: Transaction, bounds: DateRangeBounds) {
  const value = transactionDateValue(transaction.date);
  if (bounds.start && value < bounds.start.getTime()) return false;
  if (bounds.end && value > bounds.end.getTime()) return false;
  return true;
}

/** Free-tier allowance for AI auto-categorisation, after which the user is
    asked to upgrade. */
export const AI_FREE_CATEGORISATION_LIMIT = 25;

/** How many of the account's transactions Copilot has categorised so far.
    Counts the whole book, not the current filter — the allowance is an
    account-level quota, not a property of what's on screen. */
export function countAiCategorised(transactions: Transaction[] = TRANSACTIONS) {
  return transactions.filter((transaction) => transaction.categorySetByAI).length;
}

/** MOCK — the scripted conversation behind "Help me decide": the description
    the user gives, then one follow-up whose answers land on different
    categories. Keyed by transaction so the demo reads like a real exchange
    about that specific payment. */
export type HelpDecideAnswer = {
  label: string;
  category: string;
  reason: string;
};

export type HelpDecideScript = {
  /** Appears in the composer when the user clicks it or the mic. */
  phrase: string;
  question: string;
  answers: HelpDecideAnswer[];
};

/**
 * PROTOTYPE: one scripted exchange, used from every transaction so the flow can
 * be demonstrated wherever "Help me decide" is opened. In a real build this
 * would be per-transaction; the uniform question is the showcase because the
 * answer genuinely turns on a single follow-up (HMRC's permanent-logo test).
 */
const UNIFORM_SCRIPT: HelpDecideScript = {
  phrase: "I bought t-shirts for my staff to wear on site.",
  question:
    "Do they carry your logo permanently — embroidered or printed on, rather than a badge that comes off?",
  answers: [
    {
      label: "Yes, our logo is printed on",
      category: "staff-training-and-other-costs",
      reason:
        "Allowable. A permanent, prominent logo makes them a uniform rather than everyday clothing, so they pass HMRC's \u201cwholly and exclusively\u201d test.",
    },
    {
      label: "No, they're plain",
      category: "non-business-money-out",
      reason:
        "Not allowable. HMRC treats plain t-shirts as ordinary clothing with a dual purpose \u2014 you could wear them outside work \u2014 so they fail the \u201cwholly and exclusively\u201d test, even if you only wear them on site.",
    },
  ],
};

/** Label for any category value, from the full set — the scripted answer can
    name a category that isn't in a given transaction's own option list. */
export function getCategoryLabel(value: string) {
  return (
    [...MONEY_IN_CATEGORIES, ...MONEY_OUT_CATEGORIES, TRANSFER_CATEGORY].find(
      (option) => option.value === value,
    )?.label ?? value
  );
}

/**
 * PROTOTYPE: the money-in counterpart. Credits turn on a different question —
 * whether the money is trading income or the owner's own capital going in —
 * so a credit gets its own exchange rather than being asked about uniforms.
 */
const CREDIT_SCRIPT: HelpDecideScript = {
  phrase: "Someone paid this into the business account.",
  question: "Was that from a customer for work you've done, or your own money going in?",
  answers: [
    {
      label: "From a customer",
      category: "turnover",
      reason:
        "Income from work you've done, so it counts as turnover and forms part of your taxable profit.",
    },
    {
      label: "My own money",
      category: "non-business-money-in",
      reason:
        "Your own capital going into the business isn't income, so it stays out of turnover and isn't taxed as profit.",
    },
  ],
};

export function getHelpDecideScript(transaction: Transaction): HelpDecideScript {
  return transaction.amount >= 0 ? CREDIT_SCRIPT : UNIFORM_SCRIPT;
}

export type TransactionTotals = { moneyIn: number; moneyOut: number; balance: number };

/** Money in/out and the net balance for a set of transactions. Internal
    transfers are left out of both sides — moving money between your own
    accounts isn't income or expenditure (see TRANSFER_CATEGORY). */
export function sumTransactionTotals(transactions: Transaction[]): TransactionTotals {
  let moneyIn = 0;
  let moneyOut = 0;

  for (const transaction of transactions) {
    if (transaction.pill === "Transfer") continue;
    if (transaction.amount >= 0) moneyIn += transaction.amount;
    else moneyOut += Math.abs(transaction.amount);
  }

  return { moneyIn, moneyOut, balance: moneyIn - moneyOut };
}

export type TransactionDateGroup = {
  date: string;
  transactions: Transaction[];
};

/** Groups transactions by date (newest first), for section headings above each group of tiles. */
export function groupTransactionsByDate(transactions: Transaction[]): TransactionDateGroup[] {
  const sorted = [...transactions].sort(
    (a, b) => transactionDateValue(b.date) - transactionDateValue(a.date),
  );

  const groups: TransactionDateGroup[] = [];
  for (const transaction of sorted) {
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.date === transaction.date) {
      lastGroup.transactions.push(transaction);
    } else {
      groups.push({ date: transaction.date, transactions: [transaction] });
    }
  }
  return groups;
}
