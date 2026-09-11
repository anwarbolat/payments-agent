// MOCK DATA — replace with real API responses

import { formatDDMMMYY, mockDaysAgo } from "../utils/mockDates";
import { BANK_POSTED_SEED_BY_ACCOUNT } from "./bankAccountsPostedSeed";

/** Shared page chrome for Banking area screens — matches Sales list-page eyebrows. */
export const BANKING_PAGES = {
  sectionLabel: "Banking",
  transactionsTitle: "Bank transactions",
  transactionsSubtitle:
    "Review, match and manage transactions from your connected bank accounts.",
  accountsTitle: "Accounts",
  accountsSubtitle:
    "Connect, manage and reconnect the bank accounts linked to Sage.",
} as const;

/** Tabs on Bank Accounts — transaction review workflow. */
export const BANK_ACCOUNT_TABS = [
  { id: "pending", label: "Pending", panelId: "bank-panel-pending" },
  { id: "posted", label: "Posted", panelId: "bank-panel-posted" },
  { id: "excluded", label: "Excluded", panelId: "bank-panel-excluded" },
] as const;

/** Period review Complete transactions — posted work leaves the feed. */
export const BANK_ACCOUNT_PERIOD_REVIEW_TABS = [
  { id: "pending", label: "Pending", panelId: "bank-panel-pending" },
  { id: "excluded", label: "Excluded", panelId: "bank-panel-excluded" },
] as const;

export type BankAccountTabId = (typeof BANK_ACCOUNT_TABS)[number]["id"];

export type BankAccountTransactionStatus = "unprocessed" | "matched" | "excluded";
export type BankTransactionProcessingMode = "match" | "create";
export type BankTransactionPostedBy = "Kyle Mayne" | "Copilot";
export type BankCategoryConfidenceLevel = "High" | "Medium" | "Low";

export type BankCategoryConfidence = {
  level: BankCategoryConfidenceLevel;
  explanation: string;
};

export const BANK_ACTIVITY_RANGES = [
  { id: "7-days", label: "Last 7 days" },
  { id: "month", label: "Last month" },
  { id: "quarter", label: "Last quarter" },
  { id: "6-months", label: "Last 6 months" },
  { id: "year", label: "Last year" },
] as const;

export type BankActivityRangeId = (typeof BANK_ACTIVITY_RANGES)[number]["id"];
export type BankBalanceHistoryPoint = { date: string; balance: number };

export type BankAccountTransaction = {
  id: string;
  date: string;
  description: string;
  merchantName: string;
  merchantType: string;
  /** Domain key for a local logo in public/logos/{domain}.png. */
  merchantDomain?: string;
  /** Intentional fallback for local merchants without an available brand logo. */
  merchantIcon?: "store" | "workspace";
  amount: number;
  status: BankAccountTransactionStatus;
  postedBy?: BankTransactionPostedBy;
  /** Initial bookkeeping path presented in the interactive prototype. */
  defaultProcessingMode?: BankTransactionProcessingMode;
  category?: string;
  /** Optional classifier result when confidence is independent of invoice matching. */
  categoryConfidence?: BankCategoryConfidence;
  matchingStatus?: "Full match" | "Partial match" | "No match";
  /** Seeded document reference shown when this transaction opens in Match. */
  matchedInvoiceReference?: string;
  contact?: string;
  vatRate?: BankTransactionVatRate;
  attachmentCount?: number;
  /**
   * Set on the combined all-accounts stream so reviewers can see which
   * connected account a transaction came from. Single-account views omit this.
   */
  sourceAccountName?: string;
};

export type BankTransactionPostUpdates = Pick<
  BankAccountTransaction,
  "defaultProcessingMode" | "contact" | "category" | "vatRate"
>;

export type BankTransactionBulkUpdates = Pick<
  BankAccountTransaction,
  "contact" | "category" | "vatRate"
>;

export type BankTransactionVatRate = "Standard 20%" | "Reduced 5%" | "Zero 0%" | "No VAT";

export const BANK_CONTACT_OPTIONS = [
  "M&S",
  "Octopus Energy",
  "Canny Cakes Ltd",
  "Booker Wholesale",
  "Sage Business Cloud",
  "Amazon Business",
  "Harvest Kitchen",
  "Packaging Hub Ltd",
  "American Express",
  "Tesco",
  "Sainsbury's",
  "Waitrose",
  "Aldi",
  "Lidl",
  "Morrisons",
  "ASDA",
  "Brakes",
  "Costco",
  "Nisbets",
  "Bakery Bits",
  "Deliveroo",
  "Just Eat",
  "Uber Eats",
  "SumUp",
  "Stripe",
  "Square",
  "GoCardless",
  "PayPal",
  "Thames Water",
  "British Gas",
  "BT Business",
  "EE Business",
  "Hiscox",
  "Simply Business",
  "Nest Pensions",
  "HMRC",
  "Royal Mail",
  "Post Office",
  "Shell Fuel",
  "BP Fuel",
  "TfL",
  "Screwfix",
  "Toolstation",
  "Viking",
  "Lakeland",
  "Costa Coffee",
] as const;

export const BANK_CATEGORY_OPTIONS = [
  "Sales income",
  "Raw materials",
  "Office supplies",
  "Utilities",
  "Fuel",
  "Travel",
  "Travel and subsistence",
  "Software",
  "Insurance",
  "Bank transfer",
  "Office equipment",
  "Rent",
  "Staff welfare",
  "Wages and salaries",
] as const;

/** Label for the Copilot suggestion action pinned under the Category list. */
export const SUGGEST_CATEGORY_OPTION_LABEL = "Suggest a category";

export const CATEGORY_SUGGESTION_PROMPT = "What was this transaction for?";
export const CATEGORY_SUGGESTION_SUBMIT_LABEL = "Suggest category";

export const BANK_VAT_RATE_OPTIONS: BankTransactionVatRate[] = [
  "Standard 20%",
  "Reduced 5%",
  "Zero 0%",
  "No VAT",
];

type RememberedCategoryPhrase = {
  normalised: string;
  category: string;
};

/**
 * PROTOTYPE: session memory for categories learned from Copilot suggestion coaching.
 * Replace with a real preference / ML store keyed by merchant and description.
 */
const rememberedCategoriesByMerchant = new Map<string, string>();
const rememberedCategoriesByPhrase: RememberedCategoryPhrase[] = [];

/** Keyword heuristics for the describe-to-categorise dummy. First match wins. */
const CATEGORY_DESCRIPTION_HINTS: { keywords: string[]; category: string }[] = [
  { keywords: ["flour", "sugar", "ingredient", "wholesale", "bakery supply", "dairy"], category: "Raw materials" },
  { keywords: ["lunch", "coffee", "breakfast", "team treat", "staff meal", "welfare"], category: "Staff welfare" },
  { keywords: ["petrol", "fuel", "diesel", "mileage"], category: "Fuel" },
  { keywords: ["train", "uber", "taxi", "hotel", "flight", "travel"], category: "Travel" },
  { keywords: ["rent", "lease", "premises"], category: "Rent" },
  { keywords: ["electric", "gas bill", "water", "energy", "utility", "utilities"], category: "Utilities" },
  { keywords: ["software", "subscription", "saas", "licence", "license", "app "], category: "Software" },
  { keywords: ["insurance", "cover", "policy"], category: "Insurance" },
  { keywords: ["salary", "wages", "payroll", "pay run"], category: "Wages and salaries" },
  { keywords: ["invoice paid", "customer payment", "customer paying", "takings", "payout"], category: "Sales income" },
  { keywords: ["stationery", "paper", "printer ink", "office supply"], category: "Office supplies" },
  { keywords: ["laptop", "monitor", "equipment", "furniture", "display"], category: "Office equipment" },
  { keywords: ["transfer", "own account", "savings"], category: "Bank transfer" },
];

function normaliseCategoryDescription(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Cleared between tests so describe-memory assertions stay isolated. */
export function clearRememberedBankCategories() {
  rememberedCategoriesByMerchant.clear();
  rememberedCategoriesByPhrase.length = 0;
}

export function getRememberedCategoryForMerchant(merchantName: string) {
  return rememberedCategoriesByMerchant.get(merchantName.trim().toLowerCase());
}

export function rememberBankCategorySuggestion(
  merchantName: string,
  description: string,
  category: string,
) {
  const merchantKey = merchantName.trim().toLowerCase();
  const normalised = normaliseCategoryDescription(description);
  if (!merchantKey || !normalised || !category) return;

  rememberedCategoriesByMerchant.set(merchantKey, category);

  const existingIndex = rememberedCategoriesByPhrase.findIndex(
    (entry) => entry.normalised === normalised,
  );
  if (existingIndex >= 0) {
    rememberedCategoriesByPhrase.splice(existingIndex, 1);
  }
  rememberedCategoriesByPhrase.unshift({ normalised, category });
  if (rememberedCategoriesByPhrase.length > 20) {
    rememberedCategoriesByPhrase.length = 20;
  }
}

export type BankCategorySuggestion = {
  category: string;
  /** True when the suggestion reused a previous describe answer. */
  fromMemory: boolean;
};

/**
 * PROTOTYPE: deterministic stand-in for an AI category classifier.
 * Checks remembered phrases first, then keyword heuristics, then amount heuristics.
 */
export function suggestCategoryFromDescription(
  description: string,
  options: { amount: number; merchantName: string },
): BankCategorySuggestion {
  const normalised = normaliseCategoryDescription(description);
  const rememberedPhrase = rememberedCategoriesByPhrase.find(
    (entry) => normalised.includes(entry.normalised) || entry.normalised.includes(normalised),
  );
  if (rememberedPhrase) {
    return { category: rememberedPhrase.category, fromMemory: true };
  }

  const rememberedMerchant = getRememberedCategoryForMerchant(options.merchantName);
  if (rememberedMerchant && normalised.length < 12) {
    return { category: rememberedMerchant, fromMemory: true };
  }

  for (const hint of CATEGORY_DESCRIPTION_HINTS) {
    if (hint.keywords.some((keyword) => normalised.includes(keyword))) {
      return { category: hint.category, fromMemory: false };
    }
  }

  if (options.amount > 0) {
    return { category: "Sales income", fromMemory: false };
  }

  return { category: "Office supplies", fromMemory: false };
}

/**
 * PROTOTYPE: explain the evidence behind Copilot's seeded category suggestion.
 * Replace this deterministic mock with the confidence and rationale returned by the AI service.
 */
export function getBankCategoryConfidence(
  transaction: BankAccountTransaction,
): BankCategoryConfidence {
  const rememberedCategory = getRememberedCategoryForMerchant(transaction.merchantName);
  const category = rememberedCategory
    ?? transaction.category
    ?? "Uncategorised";
  const transactionType = transaction.merchantType.toLowerCase();

  if (rememberedCategory) {
    return {
      level: "High",
      explanation: `I’m confident ${category} is the right category. You described a similar ${transaction.merchantName} transaction before, so I’m reusing what we learned.`,
    };
  }

  if (transaction.categoryConfidence) {
    return transaction.categoryConfidence;
  }

  switch (transaction.matchingStatus) {
    case "Full match":
      return {
        level: "High",
        explanation: `I’m confident ${category} is the right category. ${transaction.merchantName} is recorded as ${transactionType}, and I found similar transactions you’ve categorised this way before.`,
      };
    case "Partial match":
      return {
        level: "Medium",
        explanation: `I think ${category} is the best fit because ${transaction.merchantName} is recorded as ${transactionType}. I found a reasonable match, but not enough history to be completely certain.`,
      };
    case "No match":
    default:
      return {
        level: "Low",
        explanation: `I’m less certain about this one. I’ve suggested ${category} because ${transaction.merchantName} is recorded as ${transactionType}, but I couldn’t find a strong match in your previous transactions.`,
      };
  }
}

/**
 * PROTOTYPE: stable invoice references make the match interaction repeatable in review sessions.
 * Replace with the document reference returned by the transaction-matching service.
 */
export function getBankInvoiceReference(transaction: BankAccountTransaction) {
  if (transaction.matchedInvoiceReference) {
    return transaction.matchedInvoiceReference;
  }

  const idValue = Array.from(transaction.id).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  );

  return `SI-${2800 + (idValue % 200)}`;
}

export type BankAccountDetail = {
  id: string;
  name: string;
  institution: string;
  /** Domain key for a local logo in public/logos/{domain}.png. */
  institutionDomain: string;
  /**
   * When more than one domain is present (all-accounts stream), the header
   * shows a stacked set of institution logos instead of a single mark.
   */
  institutionDomains?: string[];
  accountType: string;
  /** Masked account number for display — empty on the combined stream. */
  accountNumber: string;
  sortCode?: string;
  lastSyncedAt: string;
  balance: number;
  currency: "GBP";
  /** Unprocessed transactions waiting in the feed */
  transactionCount: number;
  /** Seven-day closing balances for the account performance chart. */
  balanceHistory: BankBalanceHistoryPoint[];
  path: string;
  transactions: BankAccountTransaction[];
  /** Connected accounts represented in a combined stream. */
  connectedAccountCount?: number;
  /** When set, the account summary shows a reconnect warning before expiry. */
  reconnectWarning?: BankReconnectWarning;
};

export type BankReconnectWarning = {
  institutionName: string;
  daysRemaining: number;
};

const BANK_ACTIVITY_RANGE_SHAPES: Record<
  Exclude<BankActivityRangeId, "7-days">,
  { daysAgo: number[]; balanceDeltas: number[] }
> = {
  month: {
    daysAgo: [30, 25, 20, 15, 10, 5, 0],
    balanceDeltas: [-0.08, -0.04, -0.06, -0.01, 0.03, 0.01, 0],
  },
  quarter: {
    daysAgo: [90, 75, 60, 45, 30, 15, 0],
    balanceDeltas: [-0.16, -0.12, -0.15, -0.09, -0.04, 0.03, 0],
  },
  "6-months": {
    daysAgo: [180, 150, 120, 90, 60, 30, 0],
    balanceDeltas: [-0.22, -0.19, -0.24, -0.15, -0.11, -0.03, 0],
  },
  year: {
    daysAgo: [365, 304, 243, 182, 121, 60, 0],
    balanceDeltas: [-0.28, -0.24, -0.31, -0.18, -0.12, -0.04, 0],
  },
};

/**
 * PROTOTYPE: deterministic longer-range histories keep range switching believable.
 * Replace these generated points with the bank balance-history endpoint.
 */
export function getBankBalanceHistory(
  account: BankAccountDetail,
  rangeId: BankActivityRangeId,
): BankBalanceHistoryPoint[] {
  if (rangeId === "7-days") return account.balanceHistory;

  const rangeShape = BANK_ACTIVITY_RANGE_SHAPES[rangeId];
  return rangeShape.daysAgo.map((daysAgo, index) => ({
    date: formatDDMMMYY(mockDaysAgo(daysAgo)),
    balance: Number(
      (account.balance * (1 + rangeShape.balanceDeltas[index])).toFixed(2),
    ),
  }));
}

/** Route id for the Bank Accounts landing page that merges every feed. */
export const COMBINED_BANK_ACCOUNT_ID = "all-accounts";

const BANK_DATE_MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

/** Parse display dates like `04 Aug 26` so the combined stream can sort newest first. */
export function bankTransactionDateValue(dateLabel: string) {
  const [dayLabel, monthLabel, yearLabel] = dateLabel.split(" ");
  const month = BANK_DATE_MONTHS[monthLabel];
  if (month === undefined) return 0;
  const year = 2000 + Number(yearLabel);
  return new Date(year, month, Number(dayLabel)).getTime();
}

/**
 * Category shown in the table row — remembered override wins over the seeded
 * value. A row is either categorised or it is not: there is no "Uncategorised"
 * category to fall back on, so an unset category reads as empty.
 */
export function getBankTransactionDisplayCategory(transaction: BankAccountTransaction) {
  return getRememberedCategoryForMerchant(transaction.merchantName)
    ?? transaction.category
    ?? "";
}

function gbp(amount: number) {
  return amount;
}

function withPostedSeed(account: BankAccountDetail): BankAccountDetail {
  const seeded = BANK_POSTED_SEED_BY_ACCOUNT[account.id] ?? [];
  if (!seeded.length) return account;
  return {
    ...account,
    transactions: [...account.transactions, ...seeded],
  };
}

/**
 * Seven representative items for the prototype review queue: Sage, five
 * additional branded merchants, and one local merchant without a logo.
 */
const BANK_PENDING_REVIEW_TRANSACTION_IDS = new Set([
  "bar-1",
  "bar-2",
  "bar-3",
  "bar-4",
  "bar-9",
  "bar-15",
  "bar-16",
  "bar-17",
  "bar-18",
  "bar-19",
  "bar-20",
  "bar-21",
  "bar-22",
  "bar-23",
  "bar-24",
  "bar-25",
  "bar-26",
  "star-1",
  "star-5",
  "star-6",
  "star-7",
  "star-8",
  "star-9",
  "amex-1",
  "amex-3",
  "amex-4",
  "amex-5",
  "amex-6",
]);

function withCuratedPendingReview(account: BankAccountDetail): BankAccountDetail {
  const transactions = account.transactions.map((transaction) => (
    transaction.status === "unprocessed"
      && !BANK_PENDING_REVIEW_TRANSACTION_IDS.has(transaction.id)
      ? {
          ...transaction,
          status: "matched" as const,
          matchingStatus: "Full match" as const,
        }
      : transaction
  ));

  return {
    ...account,
    transactionCount: transactions.filter(
      (transaction) => transaction.status === "unprocessed",
    ).length,
    transactions,
  };
}

/**
 * Most transactions arrive with their data complete; a minority are missing
 * something for the client to fill in. Posted history is always complete — it
 * has already been through the books.
 *
 * Keyed by id rather than position so the curated demos keep the fields they
 * exist to show. Two rows lose their category as well, so review-list clients
 * (who only set a category) have an Incomplete list of their own.
 */
const CLIENT_DATA_GAPS: Record<string, readonly ("contact" | "category" | "vatRate")[]> = {
  "bar-1": ["vatRate", "category"],
  "bar-3": ["contact"],
  "bar-9": ["contact", "vatRate"],
  "star-1": ["contact", "vatRate", "category"],
};

function withClientDataGaps(account: BankAccountDetail): BankAccountDetail {
  return {
    ...account,
    transactions: account.transactions.map((transaction) => {
      const gaps = CLIENT_DATA_GAPS[transaction.id];
      if (transaction.status !== "unprocessed" || !gaps) return transaction;

      const next = { ...transaction };
      gaps.forEach((field) => {
        delete next[field];
      });
      return next;
    }),
  };
}

/** MOCK DATA — Rose & Rye connected bank accounts */
const BANK_ACCOUNTS_BASE: BankAccountDetail[] = [
  {
    id: "barclays-current",
    name: "Barclays Business Current",
    institution: "Barclays",
    institutionDomain: "barclays.co.uk",
    accountType: "Current account",
    accountNumber: "•••• 4821",
    sortCode: "20-00-00",
    lastSyncedAt: `${formatDDMMMYY(mockDaysAgo(0))}, 12:42 pm`,
    balance: gbp(18420.6),
    currency: "GBP",
    transactionCount: 12,
    balanceHistory: [
      { date: formatDDMMMYY(mockDaysAgo(6)), balance: gbp(16890.2) },
      { date: formatDDMMMYY(mockDaysAgo(5)), balance: gbp(17220.55) },
      { date: formatDDMMMYY(mockDaysAgo(4)), balance: gbp(16984.11) },
      { date: formatDDMMMYY(mockDaysAgo(3)), balance: gbp(18120.44) },
      { date: formatDDMMMYY(mockDaysAgo(2)), balance: gbp(17760.18) },
      { date: formatDDMMMYY(mockDaysAgo(1)), balance: gbp(18295.2) },
      { date: formatDDMMMYY(mockDaysAgo(0)), balance: gbp(18420.6) },
    ],
    path: "/bank/barclays-current",
    transactions: [
      {
        id: "bar-1",
        date: formatDDMMMYY(mockDaysAgo(0)),
        description: "Card payment",
        merchantName: "M&S",
        merchantType: "Groceries",
        merchantDomain: "marksandspencer.com",
        amount: -86.42,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Staff welfare",
        matchingStatus: "Full match",
        contact: "M&S",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-2",
        date: formatDDMMMYY(mockDaysAgo(0)),
        description: "Direct debit",
        merchantName: "Octopus Energy",
        merchantType: "Utilities",
        merchantDomain: "octopus.energy",
        amount: -214.18,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Utilities",
        matchingStatus: "Full match",
        contact: "Octopus Energy",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-3",
        date: formatDDMMMYY(mockDaysAgo(1)),
        description: "Faster payment",
        merchantName: "Canny Cakes Ltd",
        merchantType: "Customer payment",
        merchantIcon: "store",
        amount: 523.14,
        status: "unprocessed",
        defaultProcessingMode: "match",
        category: "Sales income",
        matchingStatus: "Full match",
        matchedInvoiceReference: "SI-2806",
        contact: "Canny Cakes Ltd",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-4",
        date: formatDDMMMYY(mockDaysAgo(1)),
        description: "Card payment",
        merchantName: "IKEA Business",
        merchantType: "Bakery display supplies",
        merchantDomain: "ikea.com",
        amount: -412.9,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Office equipment",
        categoryConfidence: {
          level: "High",
          explanation: "I’m confident Office equipment is the right category. IKEA Business is recorded as bakery display supplies, and similar equipment purchases have been categorised this way before.",
        },
        matchingStatus: "No match",
        contact: "IKEA Business",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-5",
        date: formatDDMMMYY(mockDaysAgo(2)),
        description: "Standing order",
        merchantName: "Battersea Workspace",
        merchantType: "Rent and property",
        merchantIcon: "workspace",
        amount: -2850.0,
        status: "unprocessed",
        category: "Rent",
        matchingStatus: "No match",
        vatRate: "No VAT",
      },
      {
        id: "bar-6",
        date: formatDDMMMYY(mockDaysAgo(2)),
        description: "Card payment",
        merchantName: "Shell Fuel",
        merchantType: "Fuel",
        merchantDomain: "shell.com",
        amount: -68.2,
        status: "unprocessed",
        category: "Travel",
        matchingStatus: "Partial match",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-7",
        date: formatDDMMMYY(mockDaysAgo(3)),
        description: "Faster payment",
        merchantName: "Booker Wholesale",
        merchantType: "Wholesale supplies",
        merchantDomain: "booker.co.uk",
        amount: -640.0,
        status: "unprocessed",
        category: "Raw materials",
        matchingStatus: "Full match",
        contact: "Booker Wholesale",
        vatRate: "Standard 20%",
        attachmentCount: 2,
      },
      {
        id: "bar-8",
        date: formatDDMMMYY(mockDaysAgo(3)),
        description: "Card payment",
        merchantName: "Just Eat",
        merchantType: "Restaurants",
        merchantDomain: "just-eat.co.uk",
        amount: -12.45,
        status: "unprocessed",
        category: "Staff welfare",
        matchingStatus: "No match",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-9",
        date: formatDDMMMYY(mockDaysAgo(4)),
        description: "Direct debit",
        merchantName: "Sage Business Cloud",
        merchantType: "SaaS / Software",
        merchantDomain: "sage.com",
        amount: -79.0,
        status: "unprocessed",
        category: "Software",
        matchingStatus: "Full match",
        contact: "Sage Business Cloud",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-10",
        date: formatDDMMMYY(mockDaysAgo(4)),
        description: "Card payment",
        merchantName: "Amazon Business",
        merchantType: "Office supplies",
        merchantDomain: "amazon.co.uk",
        amount: -156.33,
        status: "unprocessed",
        category: "Office supplies",
        matchingStatus: "Partial match",
        contact: "Amazon Business",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-11",
        date: formatDDMMMYY(mockDaysAgo(5)),
        description: "Faster payment",
        merchantName: "Harvest Kitchen",
        merchantType: "Customer payment",
        amount: 890.0,
        status: "unprocessed",
        category: "Sales income",
        matchingStatus: "Full match",
        contact: "Harvest Kitchen",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-12",
        date: formatDDMMMYY(mockDaysAgo(5)),
        description: "Card payment",
        merchantName: "Costa Coffee",
        merchantType: "Restaurants",
        merchantDomain: "costa.co.uk",
        amount: -8.6,
        status: "unprocessed",
        category: "Staff welfare",
        matchingStatus: "No match",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-13",
        date: formatDDMMMYY(mockDaysAgo(6)),
        description: "Salary transfer",
        merchantName: "Harper Stone",
        merchantType: "Payroll",
        amount: -3200.0,
        status: "matched",
        category: "Wages and salaries",
        matchingStatus: "Full match",
        vatRate: "No VAT",
      },
      {
        id: "bar-15",
        date: formatDDMMMYY(mockDaysAgo(2)),
        description: "Card payment",
        merchantName: "Booker Wholesale",
        merchantType: "Wholesale supplies",
        merchantDomain: "booker.co.uk",
        amount: -642.18,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Raw materials",
        matchingStatus: "No match",
        contact: "Booker Wholesale",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-16",
        date: formatDDMMMYY(mockDaysAgo(3)),
        description: "Faster payment",
        merchantName: "Harvest Kitchen",
        merchantType: "Customer payment",
        amount: 1875.0,
        status: "unprocessed",
        defaultProcessingMode: "match",
        category: "Sales income",
        matchingStatus: "Full match",
        contact: "Harvest Kitchen",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-17",
        date: formatDDMMMYY(mockDaysAgo(4)),
        description: "Direct debit",
        merchantName: "Thames Water",
        merchantType: "Utilities",
        merchantDomain: "thameswater.co.uk",
        amount: -96.42,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Utilities",
        matchingStatus: "No match",
        contact: "Thames Water",
        vatRate: "Zero 0%",
      },
      {
        id: "bar-18",
        date: formatDDMMMYY(mockDaysAgo(5)),
        description: "Card payment",
        merchantName: "Nisbets",
        merchantType: "Catering equipment",
        merchantDomain: "nisbets.co.uk",
        amount: -318.75,
        status: "unprocessed",
        defaultProcessingMode: "create",
        matchingStatus: "No match",
        attachmentCount: 2,
      },
      {
        id: "bar-19",
        date: formatDDMMMYY(mockDaysAgo(6)),
        description: "Faster payment",
        merchantName: "Bramfield Deli",
        merchantType: "Customer payment",
        amount: 486.3,
        status: "unprocessed",
        defaultProcessingMode: "match",
        category: "Sales income",
        matchingStatus: "Partial match",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-20",
        date: formatDDMMMYY(mockDaysAgo(8)),
        description: "Card payment",
        merchantName: "Royal Mail",
        merchantType: "Postage",
        merchantDomain: "royalmail.com",
        amount: -58.4,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Office supplies",
        matchingStatus: "No match",
        contact: "Royal Mail",
        vatRate: "Zero 0%",
      },
      {
        id: "bar-21",
        date: formatDDMMMYY(mockDaysAgo(10)),
        description: "Direct debit",
        merchantName: "Hiscox",
        merchantType: "Insurance",
        merchantDomain: "hiscox.co.uk",
        amount: -142.9,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Insurance",
        matchingStatus: "No match",
        contact: "Hiscox",
        vatRate: "No VAT",
        attachmentCount: 1,
      },
      {
        id: "bar-22",
        date: formatDDMMMYY(mockDaysAgo(12)),
        description: "Faster payment",
        merchantName: "Copper Lane Cafe",
        merchantType: "Customer payment",
        amount: 928.65,
        status: "unprocessed",
        defaultProcessingMode: "match",
        category: "Sales income",
        matchingStatus: "Full match",
        contact: "Copper Lane Cafe",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-23",
        date: formatDDMMMYY(mockDaysAgo(14)),
        description: "Card payment",
        merchantName: "Screwfix",
        merchantType: "Property and equipment repairs",
        merchantDomain: "screwfix.com",
        amount: -87.24,
        status: "unprocessed",
        defaultProcessingMode: "create",
        matchingStatus: "No match",
      },
      {
        id: "bar-24",
        date: formatDDMMMYY(mockDaysAgo(16)),
        description: "Standing order",
        merchantName: "Battersea Workspace",
        merchantType: "Rent and property",
        amount: -2850.0,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Rent",
        matchingStatus: "No match",
        contact: "Battersea Workspace",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-25",
        date: formatDDMMMYY(mockDaysAgo(18)),
        description: "Faster payment",
        merchantName: "Northgate Hotel Group",
        merchantType: "Customer payment",
        amount: 3240.0,
        status: "unprocessed",
        defaultProcessingMode: "match",
        category: "Sales income",
        matchingStatus: "Full match",
        contact: "Northgate Hotel Group",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-26",
        date: formatDDMMMYY(mockDaysAgo(20)),
        description: "Card payment",
        merchantName: "Bakery Bits",
        merchantType: "Wholesale supplies",
        merchantDomain: "bakerybits.co.uk",
        amount: -214.6,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Raw materials",
        matchingStatus: "No match",
        contact: "Bakery Bits",
        vatRate: "Standard 20%",
      },
      {
        id: "bar-14",
        date: formatDDMMMYY(mockDaysAgo(7)),
        description: "Faster payment",
        merchantName: "Borough Market Stall",
        merchantType: "Customer payment",
        amount: 1240.5,
        status: "matched",
        category: "Sales income",
        matchingStatus: "Full match",
        vatRate: "Standard 20%",
      },
    ],
  },
  {
    id: "starling-current",
    name: "Starling Business",
    institution: "Starling Bank",
    institutionDomain: "starlingbank.com",
    accountType: "Current account",
    accountNumber: "•••• 9173",
    sortCode: "60-83-70",
    lastSyncedAt: `${formatDDMMMYY(mockDaysAgo(0))}, 12:39 pm`,
    balance: gbp(3264.18),
    currency: "GBP",
    transactionCount: 4,
    balanceHistory: [
      { date: formatDDMMMYY(mockDaysAgo(6)), balance: gbp(2890.12) },
      { date: formatDDMMMYY(mockDaysAgo(5)), balance: gbp(3120.44) },
      { date: formatDDMMMYY(mockDaysAgo(4)), balance: gbp(3078.8) },
      { date: formatDDMMMYY(mockDaysAgo(3)), balance: gbp(3380.5) },
      { date: formatDDMMMYY(mockDaysAgo(2)), balance: gbp(3195.06) },
      { date: formatDDMMMYY(mockDaysAgo(1)), balance: gbp(3302.22) },
      { date: formatDDMMMYY(mockDaysAgo(0)), balance: gbp(3264.18) },
    ],
    path: "/bank/starling-current",
    transactions: [
      {
        id: "star-1",
        date: formatDDMMMYY(mockDaysAgo(0)),
        description: "Card payment",
        merchantName: "Uber Eats",
        merchantType: "Restaurants",
        merchantDomain: "ubereats.com",
        amount: -24.9,
        status: "unprocessed",
        category: "Staff welfare",
        matchingStatus: "No match",
        vatRate: "Standard 20%",
      },
      {
        id: "star-2",
        date: formatDDMMMYY(mockDaysAgo(1)),
        description: "Faster payment",
        merchantName: "Packaging Hub Ltd",
        merchantType: "Packaging supplies",
        amount: -188.4,
        status: "unprocessed",
        category: "Raw materials",
        matchingStatus: "Full match",
        contact: "Packaging Hub Ltd",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "star-5",
        date: formatDDMMMYY(mockDaysAgo(2)),
        description: "Card payment",
        merchantName: "Toolstation",
        merchantType: "Property and equipment repairs",
        merchantDomain: "toolstation.com",
        amount: -64.85,
        status: "unprocessed",
        defaultProcessingMode: "create",
        matchingStatus: "No match",
      },
      {
        id: "star-6",
        date: formatDDMMMYY(mockDaysAgo(4)),
        description: "Direct debit",
        merchantName: "BT Business",
        merchantType: "Phone and internet",
        merchantDomain: "bt.com",
        amount: -78.0,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Utilities",
        matchingStatus: "No match",
        contact: "BT Business",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "star-7",
        date: formatDDMMMYY(mockDaysAgo(6)),
        description: "Faster payment",
        merchantName: "Ashcroft Farm Shop",
        merchantType: "Customer payment",
        amount: 412.75,
        status: "unprocessed",
        defaultProcessingMode: "match",
        category: "Sales income",
        matchingStatus: "Full match",
        contact: "Ashcroft Farm Shop",
        vatRate: "Standard 20%",
      },
      {
        id: "star-8",
        date: formatDDMMMYY(mockDaysAgo(9)),
        description: "Card payment",
        merchantName: "Viking",
        merchantType: "Office supplies",
        merchantDomain: "viking-direct.co.uk",
        amount: -126.3,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Office supplies",
        matchingStatus: "No match",
        contact: "Viking",
        vatRate: "Standard 20%",
      },
      {
        id: "star-9",
        date: formatDDMMMYY(mockDaysAgo(13)),
        description: "Card payment",
        merchantName: "Shell Fuel",
        merchantType: "Fuel",
        merchantDomain: "shell.co.uk",
        amount: -72.18,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Fuel",
        matchingStatus: "No match",
        vatRate: "Standard 20%",
      },
      {
        id: "star-3",
        date: formatDDMMMYY(mockDaysAgo(2)),
        description: "Interest credit",
        merchantName: "Starling Bank",
        merchantType: "Banking",
        merchantDomain: "starlingbank.com",
        amount: 4.12,
        status: "unprocessed",
        category: "Sales income",
        matchingStatus: "Full match",
        contact: "Starling Bank",
        vatRate: "No VAT",
      },
      {
        id: "star-4",
        date: formatDDMMMYY(mockDaysAgo(3)),
        description: "Card payment",
        merchantName: "Apple App Store",
        merchantType: "SaaS / Software",
        merchantDomain: "apple.com",
        amount: -9.99,
        status: "unprocessed",
        category: "Software",
        matchingStatus: "Partial match",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "star-5",
        date: formatDDMMMYY(mockDaysAgo(8)),
        description: "Transfer from Barclays Business Current",
        merchantName: "Barclays",
        merchantType: "Bank transfer",
        merchantDomain: "barclays.co.uk",
        amount: 1500.0,
        status: "matched",
        category: "Bank transfer",
        matchingStatus: "Full match",
        vatRate: "No VAT",
      },
    ],
  },
  {
    id: "amex-card",
    name: "American Express",
    institution: "American Express",
    institutionDomain: "americanexpress.com",
    accountType: "Credit card",
    accountNumber: "•••• 1004",
    lastSyncedAt: `${formatDDMMMYY(mockDaysAgo(0))}, 11:58 am`,
    balance: gbp(-1248.72),
    currency: "GBP",
    transactionCount: 1,
    balanceHistory: [
      { date: formatDDMMMYY(mockDaysAgo(6)), balance: gbp(-980.4) },
      { date: formatDDMMMYY(mockDaysAgo(5)), balance: gbp(-1042.8) },
      { date: formatDDMMMYY(mockDaysAgo(4)), balance: gbp(-1018.26) },
      { date: formatDDMMMYY(mockDaysAgo(3)), balance: gbp(-1095.14) },
      { date: formatDDMMMYY(mockDaysAgo(2)), balance: gbp(-1124.82) },
      { date: formatDDMMMYY(mockDaysAgo(1)), balance: gbp(-1062.72) },
      { date: formatDDMMMYY(mockDaysAgo(0)), balance: gbp(-1248.72) },
    ],
    path: "/bank/amex-card",
    reconnectWarning: {
      institutionName: "American Express",
      daysRemaining: 10,
    },
    transactions: [
      {
        id: "amex-1",
        date: formatDDMMMYY(mockDaysAgo(1)),
        description: "Card payment",
        merchantName: "Booking.com",
        merchantType: "Travel",
        merchantDomain: "booking.com",
        amount: -186.0,
        status: "unprocessed",
        category: "Travel and subsistence",
        matchingStatus: "Partial match",
        contact: "American Express",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "amex-3",
        date: formatDDMMMYY(mockDaysAgo(3)),
        description: "Card payment",
        merchantName: "Amazon Business",
        merchantType: "Office supplies",
        merchantDomain: "amazon.co.uk",
        amount: -238.94,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Office supplies",
        matchingStatus: "No match",
        contact: "Amazon Business",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "amex-4",
        date: formatDDMMMYY(mockDaysAgo(5)),
        description: "Card payment",
        merchantName: "Sage Business Cloud",
        merchantType: "SaaS / Software",
        merchantDomain: "sage.com",
        amount: -84.0,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Software",
        matchingStatus: "Full match",
        contact: "Sage Business Cloud",
        vatRate: "Standard 20%",
      },
      {
        id: "amex-5",
        date: formatDDMMMYY(mockDaysAgo(7)),
        description: "Card payment",
        merchantName: "EE Business",
        merchantType: "Phone and internet",
        merchantDomain: "ee.co.uk",
        amount: -46.5,
        status: "unprocessed",
        defaultProcessingMode: "create",
        matchingStatus: "No match",
      },
      {
        id: "amex-6",
        date: formatDDMMMYY(mockDaysAgo(11)),
        description: "Card payment",
        merchantName: "Brakes",
        merchantType: "Wholesale supplies",
        merchantDomain: "brake.co.uk",
        amount: -496.82,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Raw materials",
        matchingStatus: "Partial match",
        contact: "Brakes",
        vatRate: "Standard 20%",
        attachmentCount: 2,
      },
      {
        id: "amex-2",
        date: formatDDMMMYY(mockDaysAgo(9)),
        description: "Card payment",
        merchantName: "Dell Technologies",
        merchantType: "Computer equipment",
        merchantDomain: "dell.com",
        amount: -1062.72,
        status: "matched",
        category: "Office equipment",
        matchingStatus: "Full match",
        contact: "American Express",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
    ],
  },
];

export const BANK_ACCOUNTS: BankAccountDetail[] = BANK_ACCOUNTS_BASE
  .map(withCuratedPendingReview)
  .map(withClientDataGaps)
  .map(withPostedSeed);

export function getBankAccountById(id: string | undefined) {
  if (!id) return undefined;
  if (id === COMBINED_BANK_ACCOUNT_ID) return getCombinedBankAccount();
  return BANK_ACCOUNTS.find((account) => account.id === id);
}

/**
 * Builds one BankAccountDetail that merges every connected feed.
 * The landing page and single-account pages both pass this shape into
 * BankAccountsScreen, so Pending / Posted / Match / Create stay identical.
 */
/** Surfaces reconnect warnings on single-account pages and the combined stream. */
export function getAccountReconnectWarning(
  account: BankAccountDetail,
): BankReconnectWarning | undefined {
  if (account.reconnectWarning) return account.reconnectWarning;

  if (account.connectedAccountCount && account.connectedAccountCount > 1) {
    return BANK_ACCOUNTS.find((entry) => entry.reconnectWarning)?.reconnectWarning;
  }

  return undefined;
}

export function getCombinedBankAccount(
  accounts: BankAccountDetail[] = BANK_ACCOUNTS,
): BankAccountDetail {
  const transactions = accounts
    .flatMap((account) =>
      account.transactions.map((transaction) => ({
        ...transaction,
        sourceAccountName: account.name,
      })),
    )
    .sort((left, right) => {
      const dateDelta = bankTransactionDateValue(right.date) - bankTransactionDateValue(left.date);
      if (dateDelta !== 0) return dateDelta;
      return left.id.localeCompare(right.id);
    });

  const balanceHistory = (accounts[0]?.balanceHistory ?? []).map((point, index) => ({
    date: point.date,
    balance: accounts.reduce(
      (total, account) => total + (account.balanceHistory[index]?.balance ?? 0),
      0,
    ),
  }));

  const unprocessedCount = transactions.filter(
    (transaction) => transaction.status === "unprocessed",
  ).length;

  // Prefer the freshest sync stamp — seeded data lists the most recent account first.
  const lastSyncedAt = accounts[0]?.lastSyncedAt ?? formatDDMMMYY(mockDaysAgo(0));

  return {
    id: COMBINED_BANK_ACCOUNT_ID,
    name: "Bank transactions",
    institution: "All accounts",
    institutionDomain: accounts[0]?.institutionDomain ?? "",
    institutionDomains: accounts.map((account) => account.institutionDomain),
    accountType: "All accounts",
    accountNumber: "",
    lastSyncedAt,
    balance: accounts.reduce((total, account) => total + account.balance, 0),
    currency: "GBP",
    transactionCount: unprocessedCount,
    balanceHistory,
    path: "/bank",
    transactions,
    connectedAccountCount: accounts.length,
  };
}

/**
 * Posted (matched) lines newest-first — same feed the Posted tab shows.
 * Copilot’s “processed automatically” canvas reuses this so both places match.
 */
export function getPostedBankTransactions(
  account: BankAccountDetail = getCombinedBankAccount(),
): BankAccountTransaction[] {
  return account.transactions.filter((transaction) => transaction.status === "matched");
}

/** Pending lines newest-first — shared by Banking and Copilot's review sequence. */
export function getPendingBankTransactions(
  account: BankAccountDetail = getCombinedBankAccount(),
): BankAccountTransaction[] {
  return account.transactions.filter((transaction) => transaction.status === "unprocessed");
}

export function postBankTransaction(
  transactions: BankAccountTransaction[],
  transactionId: string,
  updates?: BankTransactionPostUpdates,
) {
  return transactions.map((transaction) => (
    transaction.id === transactionId
      ? {
          ...transaction,
          ...updates,
          status: "matched" as const,
          postedBy: "Kyle Mayne" as const,
          matchingStatus: "Full match" as const,
        }
      : transaction
  ));
}

export function undoPostedBankTransaction(
  transactions: BankAccountTransaction[],
  transactionId: string,
) {
  return transactions.map((transaction) => (
    transaction.id === transactionId
      ? { ...transaction, status: "unprocessed" as const }
      : transaction
  ));
}

/**
 * PROTOTYPE: bulk status update standing in for the banking API endpoint.
 * The caller supplies explicit row IDs so filtered selections stay scoped.
 */
export function setBankTransactionStatus(
  transactions: BankAccountTransaction[],
  transactionIds: readonly string[],
  status: BankAccountTransactionStatus,
) {
  const selectedIds = new Set(transactionIds);
  return transactions.map((transaction) => (
    selectedIds.has(transaction.id) ? { ...transaction, status } : transaction
  ));
}

/** PROTOTYPE: applies shared accounting values to explicitly selected rows. */
export function updateBankTransactions(
  transactions: BankAccountTransaction[],
  transactionIds: readonly string[],
  updates: BankTransactionBulkUpdates,
) {
  const selectedIds = new Set(transactionIds);
  return transactions.map((transaction) => (
    selectedIds.has(transaction.id) ? { ...transaction, ...updates } : transaction
  ));
}

export function formatBankBalance(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

/** Money in and money out read from the column and the colour, not a sign. */
/**
 * Money in a table cell. `signed` marks the direction with + or -; leave it off
 * where the row already says which way the money went, or where the sign is
 * noise — a journal line, or an invoice being matched.
 */
export function formatBankAmount(amount: number, { signed = false } = {}) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    ...(signed ? { signDisplay: "exceptZero" as const } : {}),
  }).format(signed ? amount : Math.abs(amount));
}

export function bankTransactionStatusLabel(status: BankAccountTransactionStatus) {
  switch (status) {
    case "unprocessed":
      return "To categorise";
    case "matched":
      return "Matched";
    case "excluded":
      return "Excluded";
  }
}
