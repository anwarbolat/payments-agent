// MOCK DATA — replace with real API responses

import { formatDDMMMYY, mockDaysAgo } from "../utils/mockDates";

/** Tabs on Bank Accounts — transaction review workflow. */
export const BANK_ACCOUNT_TABS = [
  { id: "pending", label: "Pending", panelId: "bank-panel-pending" },
  { id: "posted", label: "Posted", panelId: "bank-panel-posted" },
  { id: "excluded", label: "Excluded", panelId: "bank-panel-excluded" },
] as const;

export type BankAccountTabId = (typeof BANK_ACCOUNT_TABS)[number]["id"];

export type BankAccountTransactionStatus = "unprocessed" | "matched" | "excluded";
export type BankTransactionProcessingMode = "match" | "create";
export type BankCategoryConfidenceLevel = "High" | "Medium" | "Low";

export type BankCategoryConfidence = {
  level: BankCategoryConfidenceLevel;
  explanation: string;
};

export type BankAccountTransaction = {
  id: string;
  date: string;
  description: string;
  merchantName: string;
  merchantType: string;
  /** Official merchant domain used to resolve a sharp brand mark in the prototype. */
  merchantDomain?: string;
  /** Intentional fallback for local merchants without an available brand logo. */
  merchantIcon?: "store" | "workspace";
  amount: number;
  status: BankAccountTransactionStatus;
  /** Initial bookkeeping path presented in the interactive prototype. */
  defaultProcessingMode?: BankTransactionProcessingMode;
  category?: string;
  matchingStatus?: "Full match" | "Partial match" | "No match";
  contact?: string;
  vatRate?: BankTransactionVatRate;
  attachmentCount?: number;
};

export type BankTransactionPostUpdates = Pick<
  BankAccountTransaction,
  "defaultProcessingMode" | "contact" | "category" | "vatRate"
>;

export type BankTransactionVatRate = "Standard 20%" | "Reduced 5%" | "Zero 0%" | "No VAT";

export const BANK_CONTACT_OPTIONS = [
  "M&S Foodhall Battersea",
  "Octopus Energy",
  "Canny Cakes Ltd",
  "Booker Wholesale",
  "Booker Wholesale",
  "Sage Business Cloud",
  "Amazon Business",
  "Harvest Kitchen",
  "Packaging Hub Ltd",
  "American Express",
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
  "Bank transfer",
  "Office equipment",
  "Rent",
  "Staff welfare",
  "Wages and salaries",
] as const;

export const BANK_VAT_RATE_OPTIONS: BankTransactionVatRate[] = [
  "Standard 20%",
  "Reduced 5%",
  "Zero 0%",
  "No VAT",
];

/**
 * PROTOTYPE: explain the evidence behind Copilot's seeded category suggestion.
 * Replace this deterministic mock with the confidence and rationale returned by the AI service.
 */
export function getBankCategoryConfidence(
  transaction: BankAccountTransaction,
): BankCategoryConfidence {
  const category = transaction.category ?? "Uncategorised";
  const transactionType = transaction.merchantType.toLowerCase();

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
  /** Official institution domain used to resolve a sharp brand mark in the prototype. */
  institutionDomain: string;
  accountType: string;
  /** Masked account number for display */
  accountNumber: string;
  sortCode?: string;
  lastSyncedAt: string;
  balance: number;
  currency: "GBP";
  /** Unprocessed transactions waiting in the feed */
  transactionCount: number;
  /** Seven-day closing balances for the account performance chart. */
  balanceHistory: { date: string; balance: number }[];
  path: string;
  transactions: BankAccountTransaction[];
};

function gbp(amount: number) {
  return amount;
}

/** MOCK DATA — Rose & Rye connected bank accounts */
export const BANK_ACCOUNTS: BankAccountDetail[] = [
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
    path: "/spend/banking/barclays-current",
    transactions: [
      {
        id: "bar-1",
        date: formatDDMMMYY(mockDaysAgo(0)),
        description: "Card payment — M&S Foodhall Battersea",
        merchantName: "M&S Foodhall Battersea",
        merchantType: "Groceries",
        merchantDomain: "marksandspencer.com",
        amount: -86.42,
        status: "unprocessed",
        defaultProcessingMode: "create",
        category: "Staff welfare",
        matchingStatus: "Full match",
        contact: "M&S Foodhall Battersea",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-2",
        date: formatDDMMMYY(mockDaysAgo(0)),
        description: "Direct debit — Octopus Energy",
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
        description: "Faster payment from Canny Cakes Ltd",
        merchantName: "Canny Cakes Ltd",
        merchantType: "Customer payment",
        merchantIcon: "store",
        amount: 523.14,
        status: "unprocessed",
        category: "Sales income",
        matchingStatus: "Partial match",
        contact: "Canny Cakes Ltd",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-4",
        date: formatDDMMMYY(mockDaysAgo(1)),
        description: "Card payment — IKEA Business",
        merchantName: "IKEA Business",
        merchantType: "Bakery display supplies",
        merchantDomain: "ikea.com",
        amount: -412.9,
        status: "unprocessed",
        category: "Raw materials",
        matchingStatus: "Full match",
        contact: "IKEA Business",
        vatRate: "Standard 20%",
        attachmentCount: 1,
      },
      {
        id: "bar-5",
        date: formatDDMMMYY(mockDaysAgo(2)),
        description: "Standing order — Rent unit 4",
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
        description: "Card payment — Shell Fuel",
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
        description: "Faster payment — Booker Wholesale",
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
        description: "Card payment — Just Eat",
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
        description: "Direct debit — Sage Business Cloud",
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
        description: "Card payment — Amazon Business",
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
        description: "Faster payment from Harvest Kitchen",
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
        description: "Card payment — Costa Coffee",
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
        description: "Salary transfer — Harper Stone",
        merchantName: "Harper Stone",
        merchantType: "Payroll",
        amount: -3200.0,
        status: "matched",
        category: "Wages and salaries",
        matchingStatus: "Full match",
        vatRate: "No VAT",
      },
      {
        id: "bar-14",
        date: formatDDMMMYY(mockDaysAgo(7)),
        description: "Faster payment from Borough Market stall",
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
    path: "/spend/banking/starling-current",
    transactions: [
      {
        id: "star-1",
        date: formatDDMMMYY(mockDaysAgo(0)),
        description: "Card payment — Uber Eats",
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
        description: "Faster payment — Packaging Hub Ltd",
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
        description: "Card payment — Apple App Store",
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
    path: "/spend/banking/amex-card",
    transactions: [
      {
        id: "amex-1",
        date: formatDDMMMYY(mockDaysAgo(1)),
        description: "Card payment — Hotel Booking.com",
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
        id: "amex-2",
        date: formatDDMMMYY(mockDaysAgo(9)),
        description: "Card payment — Dell Technologies",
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

export function getBankAccountById(id: string | undefined) {
  if (!id) return undefined;
  return BANK_ACCOUNTS.find((account) => account.id === id);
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

export function formatBankBalance(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

export function formatBankAmount(amount: number) {
  const formatted = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Math.abs(amount));

  if (amount < 0) return `−${formatted}`;
  if (amount > 0) return `+${formatted}`;
  return formatted;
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
