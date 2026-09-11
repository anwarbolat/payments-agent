// MOCK DATA — replace with real API responses

import {
  getPendingBankTransactions,
  getPostedBankTransactions,
  type BankAccountTransaction,
} from "./bankAccountsData";
import {
  formatDDMMMYYYY,
  mockDayInMonth,
  mockDaysOverdue,
  MOCK_MONTH,
} from "../utils/mockDates";
import type { BankTransactionMatchCandidate } from "./bankTransactionMatchesData";

/**
 * Business feed v2 — bank feed review in For you.
 * Copilot processes the month's bank feed automatically, then asks the user to
 * settle the handful of transactions it can't decide on its own. Each question in
 * the conversation has a matching canvas view built from the data below.
 *
 * PROTOTYPE: the flow is anchored to a fixed review date (19th of the current
 * month) so the "direct debit is four days late" story always holds, regardless
 * of the real clock. Replace with the live bank feed's as-at timestamp.
 */

/** Money out is negative; money in is positive. */
export type BankReviewTransaction = {
  id: string;
  /** DD MMM YYYY — the format used across this prototype */
  date: string;
  description: string;
  /** Nominal category Copilot applied, or how it is currently sitting */
  category: string;
  amountValue: number;
  /** How Copilot has handled the line so far */
  status: string;
};

/** Label / value evidence rows shown under the transaction being discussed */
export type BankReviewFact = {
  label: string;
  value: string;
};

/** The single transaction (or expected transaction) a question is about */
export type BankReviewFocus = {
  title: string;
  /** Source transaction supplies the same merchant logo used in Banking. */
  transaction?: BankAccountTransaction;
  /** Signed, formatted GBP — right-aligned in the card */
  amount: string;
  /** Date and account line under the title */
  meta: string;
  status: string;
  statusTone?: "neutral" | "warning" | "negative" | "positive";
  facts: BankReviewFact[];
  note?: string;
};

/** Outstanding invoice the user can tick to allocate an unexplained receipt */
export type BankReviewInvoiceOption = {
  id: string;
  issuedDate: string;
  reference: string;
  amountValue: number;
  status: string;
};

export type BankReviewInvoiceMatch = {
  customerName: string;
  /** Receipt the ticked invoices are measured against */
  targetAmount: string;
  targetAmountValue: number;
  invoices: BankReviewInvoiceOption[];
  caption: string;
  confirmLabel: string;
};

/** Canvas payload for one step of the banking conversation */
export type BankReviewCanvasData = {
  /** One-line explanation of what is on screen */
  summary?: string;
  focus?: BankReviewFocus;
  transactions?: BankReviewTransaction[];
  transactionsCaption?: string;
  /**
   * When true, the canvas shows the live Posted feed (same rows as Banking → Posted)
   * instead of a one-off `transactions` list.
   */
  usePostedTransactions?: boolean;
  /**
   * When true, the canvas shows the live Pending feed (same rows as Banking → Pending).
   */
  usePendingTransactions?: boolean;
  /** Exact bank-feed rows to show through the existing Posted table pattern. */
  reviewedTransactions?: BankAccountTransaction[];
  /** Selectable pending-style rows for picking a match against the focus transaction. */
  matchCandidates?: BankAccountTransaction[];
  /**
   * Copilot-only suggested records for Find matches (same shape as Banking match).
   * Never synced to Banking — selection adds composer context only.
   */
  matchContextItems?: readonly BankTransactionMatchCandidate[];
  invoiceMatch?: BankReviewInvoiceMatch;
  /** Accountant banking view labels categories as ledger accounts in follow-up actions. */
  usesLedgerAccounts?: boolean;
};

export type BankReviewPendingItem = {
  transactionId: string;
  stepId: string;
  merchantName: string;
  amount: string;
  categorySuggestion: string;
  rationale: string;
  canvas: BankReviewCanvasData;
};

const BANK_REVIEW_ACCOUNT = "Barclays Business Current ···· 4821";

/** PROTOTYPE: fixed as-at date for the review window (see file note) */
const BANK_REVIEW_AS_AT = mockDayInMonth(MOCK_MONTH.current, 19);

export const BANK_REVIEW_AS_AT_LABEL = formatDDMMMYYYY(BANK_REVIEW_AS_AT);

function roundToPence(value: number): number {
  return Math.round(value * 100) / 100;
}

/** -£318.40 / £1,284.55 — money out carries the minus sign */
export function formatBankAmount(value: number): string {
  const magnitude = Math.abs(value).toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? "-" : ""}£${magnitude}`;
}

/** £48.20 — unsigned, for prose where the direction is already clear */
function formatBankAmountAbs(value: number): string {
  return formatBankAmount(Math.abs(value));
}

function sumAmounts(transactions: { amountValue: number }[]): number {
  return roundToPence(transactions.reduce((total, row) => total + row.amountValue, 0));
}

/** Most recent given weekday (0 = Sunday) on or before a date */
function latestWeekdayOnOrBefore(date: Date, weekday: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - ((result.getDay() - weekday + 7) % 7));
  return result;
}

/**
 * Recurring merchants Copilot codes without asking — kept for narrative history
 * tables on later review steps. The summary canvas uses the live Posted feed.
 */
const AUTO_PROCESSED_MERCHANTS: {
  description: string;
  category: string;
  amountValue: number;
}[] = [
  { description: "Flour & Grain Co", category: "Cost of goods sold", amountValue: -318.4 },
  { description: "Dairy Fresh Ltd", category: "Cost of goods sold", amountValue: -186.75 },
  { description: "Booker Wholesale", category: "Cost of goods sold", amountValue: -242.1 },
  { description: "Pack & Wrap Supplies", category: "Packaging", amountValue: -74.6 },
  { description: "Stripe payout — shop tills", category: "Card takings", amountValue: 1284.55 },
  { description: "SumUp settlement — market stall", category: "Card takings", amountValue: 642.3 },
  { description: "Leeds City Council — business rates", category: "Rates", amountValue: -312 },
  { description: "Yorkshire Water", category: "Utilities", amountValue: -68.4 },
  { description: "EE Business", category: "Telephone and internet", amountValue: -46 },
  { description: "Squarespace", category: "Software subscriptions", amountValue: -34 },
  { description: "Adobe Creative Cloud", category: "Software subscriptions", amountValue: -61.99 },
  { description: "Royal Mail — postage", category: "Postage and carriage", amountValue: -32.85 },
  { description: "Nisbets — catering equipment", category: "Repairs and maintenance", amountValue: -96.4 },
  { description: "Pret A Manger — team breakfast", category: "Staff welfare", amountValue: -18.4 },
];

/** Slight variation per collection so repeat merchants don't read as clones */
const COLLECTION_MULTIPLIERS = [1, 1.06, 0.94];

/** @deprecated Prefer getPostedBankTransactions — summary canvas uses the Posted feed. */
export const BANK_REVIEW_AUTO_PROCESSED: BankReviewTransaction[] =
  AUTO_PROCESSED_MERCHANTS.flatMap((merchant, merchantIndex) =>
    COLLECTION_MULTIPLIERS.map((multiplier, collection) => {
      const day = 2 + ((merchantIndex * 4 + collection * 6) % 17);
      return {
        day,
        transaction: {
          id: `TX-${8000 + merchantIndex * 3 + collection}`,
          date: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.current, day)),
          description: merchant.description,
          category: merchant.category,
          amountValue: roundToPence(merchant.amountValue * multiplier),
          status: "Coded automatically",
        },
      };
    }),
  )
    .sort((a, b) => b.day - a.day)
    .map((entry) => entry.transaction);

/** Counts / totals mirror the Posted tab so chat copy matches the canvas table. */
const POSTED_FOR_REVIEW = getPostedBankTransactions();

export const BANK_REVIEW_AUTO_PROCESSED_COUNT = POSTED_FOR_REVIEW.length;

export const BANK_REVIEW_AUTO_PROCESSED_TOTAL_OUT = formatBankAmount(
  Math.abs(POSTED_FOR_REVIEW
    .filter((row) => row.amount < 0)
    .reduce((total, row) => total + row.amount, 0)),
);

export const BANK_REVIEW_AUTO_PROCESSED_TOTAL_IN = formatBankAmount(
  POSTED_FOR_REVIEW
    .filter((row) => row.amount > 0)
    .reduce((total, row) => total + row.amount, 0),
);

/**
 * Guidance is bespoke copy; the transaction values themselves remain sourced
 * from the Banking queue so the table and Copilot cannot drift apart.
 */
const BANK_REVIEW_CATEGORY_RATIONALE: Record<string, string> = {
  "bar-1": "The groceries description is consistent with staff food and welfare spending.",
  "bar-2": "This is a recurring energy direct debit from your usual utilities supplier.",
  "star-1": "The restaurant card payment is consistent with a staff meal.",
  "amex-1": "The Booking.com card payment is consistent with business travel costs.",
  "bar-3": "This incoming faster payment is from a customer rather than a supplier.",
  "bar-4": "These bakery display supplies are equipment used in the day-to-day business.",
  "bar-9": "This recurring direct debit is for your Sage software subscription.",
};

export const BANK_REVIEW_PENDING_TRANSACTIONS = getPendingBankTransactions();

export const BANK_REVIEW_PENDING_ITEMS: BankReviewPendingItem[] =
  BANK_REVIEW_PENDING_TRANSACTIONS.map((transaction) => {
    const categorySuggestion = transaction.category ?? "Uncategorised";
    const rationale = BANK_REVIEW_CATEGORY_RATIONALE[transaction.id]
      ?? `The merchant and bank description are consistent with ${categorySuggestion.toLowerCase()}.`;
    const processingRoute = (
      transaction.defaultProcessingMode
      ?? (transaction.matchingStatus === "Full match" ? "match" : "create")
    ) === "match"
      ? "Match"
      : "Create";

    return {
      transactionId: transaction.id,
      stepId: `bank-review-pending-${transaction.id}`,
      merchantName: transaction.merchantName,
      amount: formatBankAmount(transaction.amount),
      categorySuggestion,
      rationale,
      canvas: {
        summary: "Review Copilot's category suggestion before this transaction is posted.",
        focus: {
          title: transaction.merchantName,
          transaction,
          amount: formatBankAmount(transaction.amount),
          meta: `${transaction.date} · ${transaction.description} · ${transaction.sourceAccountName ?? BANK_REVIEW_ACCOUNT}`,
          status: "Suggestion ready",
          statusTone: "neutral",
          facts: [
            { label: "Bank description", value: `${transaction.description} · ${transaction.merchantType}` },
            { label: "Suggested category", value: categorySuggestion },
            { label: "Why this fits", value: rationale },
            { label: "Contact", value: transaction.contact ?? "Not assigned" },
            { label: "VAT rate", value: transaction.vatRate ?? "Not selected" },
            { label: "Processing route", value: processingRoute },
          ],
          note: "Post the suggestion to move this transaction to Posted, or leave it open and choose another category in Banking.",
        },
      },
    };
  });

export const BANK_REVIEW_PENDING_COUNT = BANK_REVIEW_PENDING_ITEMS.length;

/* ---------------------------------------------------------------------------
 * 1. Hotel spend on a client-meeting day
 * ------------------------------------------------------------------------ */

const HOTEL_SPEND_DATE = latestWeekdayOnOrBefore(BANK_REVIEW_AS_AT, 2);
const HOTEL_SPEND_VALUE = -48.2;

export const BANK_REVIEW_HOTEL_SPEND_WEEKDAY = "Tuesday";
export const BANK_REVIEW_HOTEL_SPEND_AMOUNT = formatBankAmountAbs(HOTEL_SPEND_VALUE);
export const BANK_REVIEW_HOTEL_SPEND_MERCHANT = "Marriott";

/** Earlier hotel charges Copilot has already coded as client entertainment */
export const BANK_REVIEW_HOTEL_SPEND_HISTORY: BankReviewTransaction[] = [
  {
    id: "TX-7742",
    date: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.lastMonth, 11)),
    description: "Radisson Blu Leeds",
    category: "Client entertainment",
    amountValue: -52.9,
    status: "Coded with your confirmation",
  },
  {
    id: "TX-7615",
    date: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.twoMonthsAgo, 6)),
    description: "Marriott Leeds",
    category: "Client entertainment",
    amountValue: -44.6,
    status: "Coded with your confirmation",
  },
  {
    id: "TX-7488",
    date: formatDDMMMYYYY(mockDayInMonth(-3, 22)),
    description: "Hilton Leeds City",
    category: "Client entertainment",
    amountValue: -61.2,
    status: "Coded with your confirmation",
  },
];

export const BANK_REVIEW_HOTEL_SPEND_CANVAS: BankReviewCanvasData = {
  summary:
    "One card payment is waiting on a category. Your calendar explains it, so a rule could handle the next one.",
  focus: {
    title: "Card payment — Marriott Leeds",
    amount: formatBankAmount(HOTEL_SPEND_VALUE),
    meta: `${BANK_REVIEW_HOTEL_SPEND_WEEKDAY} ${formatDDMMMYYYY(HOTEL_SPEND_DATE)} · ${BANK_REVIEW_ACCOUNT}`,
    status: "Needs a category",
    statusTone: "warning",
    facts: [
      { label: "Calendar match", value: "Client meeting — Belmont Kitchens, 14:00–15:30" },
      { label: "Location", value: "Marriott Leeds, 4 Trevelyan Square" },
      { label: "Suggested category", value: "Client entertainment" },
      { label: "VAT treatment", value: "No VAT reclaimed on client entertainment" },
      { label: "Similar spend", value: "3 hotel charges on client-meeting days since April" },
    ],
    note: "A rule would code hotel spend on client-meeting days automatically. You can edit or delete it at any time.",
  },
  transactions: BANK_REVIEW_HOTEL_SPEND_HISTORY,
  transactionsCaption: "Hotel spend already coded as client entertainment",
};

/* ---------------------------------------------------------------------------
 * 2. Direct debit that never arrived
 * ------------------------------------------------------------------------ */

const DIRECT_DEBIT_EXPECTED_DAY = 15;
const DIRECT_DEBIT_EXPECTED_DATE = mockDayInMonth(
  MOCK_MONTH.current,
  DIRECT_DEBIT_EXPECTED_DAY,
);
const DIRECT_DEBIT_EXPECTED_VALUE = -214.18;

export const BANK_REVIEW_DIRECT_DEBIT_SUPPLIER = "British Gas";
export const BANK_REVIEW_DIRECT_DEBIT_EXPECTED_AMOUNT = formatBankAmountAbs(
  DIRECT_DEBIT_EXPECTED_VALUE,
);
export const BANK_REVIEW_DIRECT_DEBIT_EXPECTED_DAY_LABEL = `${DIRECT_DEBIT_EXPECTED_DAY}th`;
export const BANK_REVIEW_DIRECT_DEBIT_AS_AT_DAY_LABEL = "19th";
export const BANK_REVIEW_DIRECT_DEBIT_DAYS_LATE = 19 - DIRECT_DEBIT_EXPECTED_DAY;

/** Collections that did arrive, on or near the 15th */
export const BANK_REVIEW_DIRECT_DEBIT_HISTORY: BankReviewTransaction[] = [
  {
    id: "TX-7801",
    date: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.lastMonth, 15)),
    description: "Direct debit — British Gas",
    category: "Utilities",
    amountValue: -211.05,
    status: "Collected",
  },
  {
    id: "TX-7692",
    date: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.twoMonthsAgo, 15)),
    description: "Direct debit — British Gas",
    category: "Utilities",
    amountValue: -198.42,
    status: "Collected",
  },
  {
    id: "TX-7554",
    date: formatDDMMMYYYY(mockDayInMonth(-3, 16)),
    description: "Direct debit — British Gas",
    category: "Utilities",
    amountValue: -206.84,
    status: "Collected",
  },
];

export const BANK_REVIEW_DIRECT_DEBIT_CANVAS: BankReviewCanvasData = {
  summary: `No collection has landed since ${formatDDMMMYYYY(DIRECT_DEBIT_EXPECTED_DATE)}. A lapsed mandate can mean late fees and a supply warning.`,
  focus: {
    title: "Expected direct debit — British Gas",
    amount: formatBankAmount(DIRECT_DEBIT_EXPECTED_VALUE),
    meta: `Due ${formatDDMMMYYYY(DIRECT_DEBIT_EXPECTED_DATE)} · ${BANK_REVIEW_ACCOUNT}`,
    status: `${BANK_REVIEW_DIRECT_DEBIT_DAYS_LATE} days late`,
    statusTone: "negative",
    facts: [
      { label: "Usual collection day", value: `Around the ${DIRECT_DEBIT_EXPECTED_DAY}th of each month` },
      { label: "Mandate reference", value: "BG-4471-RR" },
      {
        label: "Latest bill",
        value: `${BANK_REVIEW_DIRECT_DEBIT_EXPECTED_AMOUNT} for the current quarter`,
      },
      { label: "Last collected", value: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.lastMonth, 15)) },
      { label: "Reviewed as at", value: BANK_REVIEW_AS_AT_LABEL },
    ],
    note: "Nothing leaves the account without your approval — a manual payment would be prepared for you to confirm.",
  },
  transactions: BANK_REVIEW_DIRECT_DEBIT_HISTORY,
  transactionsCaption: "Previous British Gas collections",
};

/* ---------------------------------------------------------------------------
 * 3. Repeat coding that could become a rule
 * ------------------------------------------------------------------------ */

export const BANK_REVIEW_RULE_MERCHANT = "Fastly";
export const BANK_REVIEW_RULE_CATEGORY = "Software subscriptions";

export const BANK_REVIEW_RULE_HISTORY: BankReviewTransaction[] = [
  {
    id: "TX-7833",
    date: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.lastMonth, 8)),
    description: "Fastly Inc",
    category: BANK_REVIEW_RULE_CATEGORY,
    amountValue: -38.4,
    status: "Coded with your confirmation",
  },
  {
    id: "TX-7704",
    date: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.twoMonthsAgo, 8)),
    description: "Fastly Inc",
    category: BANK_REVIEW_RULE_CATEGORY,
    amountValue: -41.15,
    status: "Coded with your confirmation",
  },
  {
    id: "TX-7571",
    date: formatDDMMMYYYY(mockDayInMonth(-3, 9)),
    description: "Fastly Inc",
    category: BANK_REVIEW_RULE_CATEGORY,
    amountValue: -39.8,
    status: "Coded with your confirmation",
  },
];

export const BANK_REVIEW_RULE_CONFIRMED_COUNT = BANK_REVIEW_RULE_HISTORY.length;
export const BANK_REVIEW_RULE_TOTAL = formatBankAmountAbs(
  sumAmounts(BANK_REVIEW_RULE_HISTORY),
);

export const BANK_REVIEW_RULE_CANVAS: BankReviewCanvasData = {
  summary:
    "The same decision has come up three months running. A standing rule would take it off your list.",
  focus: {
    title: "Proposed rule — Fastly Inc",
    amount: formatBankAmount(sumAmounts(BANK_REVIEW_RULE_HISTORY)),
    meta: `3 payments since ${formatDDMMMYYYY(mockDayInMonth(-3, 9))} · ${BANK_REVIEW_ACCOUNT}`,
    status: "Awaiting your decision",
    statusTone: "neutral",
    facts: [
      { label: "When it applies", value: "Any payment where the description contains “Fastly”" },
      { label: "Category applied", value: BANK_REVIEW_RULE_CATEGORY },
      { label: "VAT treatment", value: "Reverse charge — US supplier" },
      { label: "Times confirmed", value: "3 of 3 coded this way" },
    ],
    note: "Rules live in Settings → Rules. You can edit or delete this one at any time.",
  },
  transactions: BANK_REVIEW_RULE_HISTORY,
  transactionsCaption: "Fastly payments coded so far",
};

/* ---------------------------------------------------------------------------
 * 4. Same-day charges that may be duplicates
 * ------------------------------------------------------------------------ */

const DUPLICATE_DATE = formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.current, 17));
const DUPLICATE_AMOUNT = -126.48;

export const BANK_REVIEW_DUPLICATE_MERCHANT = "Screwfix";

export const BANK_REVIEW_DUPLICATES: BankReviewTransaction[] = [
  "TX-8104",
  "TX-8105",
  "TX-8106",
].map((id) => ({
  id,
  date: DUPLICATE_DATE,
  description: "Card payment — Screwfix Leeds",
  category: "Repairs and maintenance",
  amountValue: DUPLICATE_AMOUNT,
  status: "Possible duplicate",
}));

export const BANK_REVIEW_DUPLICATES_COUNT = BANK_REVIEW_DUPLICATES.length;
export const BANK_REVIEW_DUPLICATES_DATE = DUPLICATE_DATE;
export const BANK_REVIEW_DUPLICATE_SINGLE_AMOUNT = formatBankAmountAbs(DUPLICATE_AMOUNT);
export const BANK_REVIEW_DUPLICATES_TOTAL = formatBankAmountAbs(
  sumAmounts(BANK_REVIEW_DUPLICATES),
);

export const BANK_REVIEW_DUPLICATES_CANVAS: BankReviewCanvasData = {
  summary: `${BANK_REVIEW_DUPLICATES_COUNT} charges at Screwfix on ${DUPLICATE_DATE}, all for ${BANK_REVIEW_DUPLICATE_SINGLE_AMOUNT}.`,
  focus: {
    title: "3 identical charges — Screwfix Leeds",
    amount: formatBankAmount(sumAmounts(BANK_REVIEW_DUPLICATES)),
    meta: `${DUPLICATE_DATE} · ${BANK_REVIEW_ACCOUNT}`,
    status: "Possible duplicate",
    statusTone: "warning",
    facts: [
      { label: "Charges", value: `3 × ${BANK_REVIEW_DUPLICATE_SINGLE_AMOUNT}` },
      { label: "Card", value: "Business debit ···· 6023" },
      { label: "Authorisation times", value: "10:42, 10:43 and 10:45" },
      { label: "Receipts attached", value: "1 of 3" },
    ],
    note: "Three tap-and-go authorisations within four minutes is a common sign of a terminal retry.",
  },
  transactions: BANK_REVIEW_DUPLICATES,
  transactionsCaption: "Charges under review",
};

/* ---------------------------------------------------------------------------
 * 5. Receipt with no explanation
 * ------------------------------------------------------------------------ */

const UNALLOCATED_RECEIPT_VALUE = 1000;
const UNALLOCATED_RECEIPT_DATE = formatDDMMMYYYY(
  mockDayInMonth(MOCK_MONTH.current, 18),
);

export const BANK_REVIEW_RECEIPT_CUSTOMER = "S Haakman";
export const BANK_REVIEW_RECEIPT_AMOUNT = formatBankAmount(UNALLOCATED_RECEIPT_VALUE);

/** SI-2718 and SI-2733 add up to the receipt exactly; the other two do not */
export const BANK_REVIEW_RECEIPT_INVOICES: BankReviewInvoiceOption[] = [
  {
    id: "SI-2718",
    issuedDate: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.lastMonth, 4)),
    reference: "Sourdough wholesale — 40 loaves",
    amountValue: 640,
    status: `${mockDaysOverdue(MOCK_MONTH.lastMonth, 4)} days overdue`,
  },
  {
    id: "SI-2733",
    issuedDate: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.lastMonth, 12)),
    reference: "Pastry order — weekly delivery",
    amountValue: 360,
    status: `${mockDaysOverdue(MOCK_MONTH.lastMonth, 12)} days overdue`,
  },
  {
    id: "SI-2751",
    issuedDate: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.current, 2)),
    reference: "Celebration cake — 60 covers",
    amountValue: 415.5,
    status: "Outstanding",
  },
  {
    id: "SI-2764",
    issuedDate: formatDDMMMYYYY(mockDayInMonth(MOCK_MONTH.current, 9)),
    reference: "Sandwich platters — office order",
    amountValue: 182.4,
    status: "Outstanding",
  },
];

export const BANK_REVIEW_RECEIPT_OUTSTANDING_TOTAL = formatBankAmountAbs(
  sumAmounts(BANK_REVIEW_RECEIPT_INVOICES),
);

export const BANK_REVIEW_RECEIPT_CANVAS: BankReviewCanvasData = {
  summary: `${BANK_REVIEW_RECEIPT_AMOUNT} arrived with no reference. Tick the invoices it settles and I'll allocate it.`,
  focus: {
    title: "Faster payment received — S HAAKMAN",
    amount: BANK_REVIEW_RECEIPT_AMOUNT,
    meta: `${UNALLOCATED_RECEIPT_DATE} · ${BANK_REVIEW_ACCOUNT}`,
    status: "Needs allocation",
    statusTone: "warning",
    facts: [
      { label: "Payment reference", value: "None supplied" },
      { label: "Customer matched on", value: "Account name and payment history" },
      { label: "Outstanding balance", value: BANK_REVIEW_RECEIPT_OUTSTANDING_TOTAL },
      { label: "Open invoices", value: `${BANK_REVIEW_RECEIPT_INVOICES.length} invoices` },
    ],
  },
  invoiceMatch: {
    customerName: BANK_REVIEW_RECEIPT_CUSTOMER,
    targetAmount: BANK_REVIEW_RECEIPT_AMOUNT,
    targetAmountValue: UNALLOCATED_RECEIPT_VALUE,
    invoices: BANK_REVIEW_RECEIPT_INVOICES,
    caption: `Outstanding invoices for ${BANK_REVIEW_RECEIPT_CUSTOMER}`,
    confirmLabel: "Allocate to selected invoices",
  },
};

/** Sentence-case list: "SI-2718 and SI-2733" / "A, B and C" */
export function joinInvoiceIds(ids: string[]): string {
  if (ids.length <= 1) return ids[0] ?? "";
  return `${ids.slice(0, -1).join(", ")} and ${ids[ids.length - 1]}`;
}

export type BankReviewAllocation = {
  invoices: BankReviewInvoiceOption[];
  allocatedAmount: string;
  /** Receipt left over after the ticked invoices are settled */
  remainingValue: number;
  remainingAmount: string;
  isExactMatch: boolean;
};

/**
 * Works out the allocation from whatever invoice references the user sent, so the
 * arithmetic in the reply and on the canvas always agrees with the selection.
 */
export function buildBankReviewAllocation(userText: string): BankReviewAllocation {
  const upperText = userText.toUpperCase();
  const invoices = BANK_REVIEW_RECEIPT_INVOICES.filter((invoice) =>
    upperText.includes(invoice.id),
  );
  const allocatedValue = sumAmounts(invoices);
  const remainingValue = roundToPence(UNALLOCATED_RECEIPT_VALUE - allocatedValue);

  return {
    invoices,
    allocatedAmount: formatBankAmount(allocatedValue),
    remainingValue,
    remainingAmount: formatBankAmount(Math.abs(remainingValue)),
    isExactMatch: remainingValue === 0 && invoices.length > 0,
  };
}

/** Canvas view confirming how the receipt was applied */
export function buildBankReviewAllocationCanvas(
  allocation: BankReviewAllocation,
): BankReviewCanvasData {
  const facts: BankReviewFact[] = allocation.invoices.map((invoice) => ({
    label: `${invoice.id} — ${invoice.reference}`,
    value: formatBankAmount(invoice.amountValue),
  }));

  facts.push({ label: "Allocated", value: allocation.allocatedAmount });
  facts.push({
    label: allocation.remainingValue > 0 ? "Held on account" : "Unallocated",
    value: allocation.isExactMatch ? formatBankAmount(0) : allocation.remainingAmount,
  });

  return {
    summary: allocation.isExactMatch
      ? "The receipt settles the selected invoices exactly. Nothing is left on account."
      : "The balance is held as a payment on account against this customer.",
    focus: {
      title: "Receipt allocated — S HAAKMAN",
      amount: BANK_REVIEW_RECEIPT_AMOUNT,
      meta: `${UNALLOCATED_RECEIPT_DATE} · ${BANK_REVIEW_ACCOUNT}`,
      status: allocation.isExactMatch ? "Fully allocated" : "Part allocated",
      statusTone: allocation.isExactMatch ? "positive" : "warning",
      facts,
    },
  };
}
