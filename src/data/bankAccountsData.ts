// MOCK DATA — replace with real API responses

import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

/** Tabs on Bank Accounts — transaction review workflow. */
export const BANK_ACCOUNT_TABS = [
  { id: "to-review", label: "To review", panelId: "bank-panel-to-review" },
  { id: "suggested", label: "Suggested", panelId: "bank-panel-suggested" },
  { id: "complete", label: "Complete", panelId: "bank-panel-complete" },
] as const;

export type BankAccountTabId = (typeof BANK_ACCOUNT_TABS)[number]["id"];

export type BankAccountTransactionStatus = "unprocessed" | "matched" | "excluded";

export type BankAccountTransaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: BankAccountTransactionStatus;
};

export type BankAccountDetail = {
  id: string;
  name: string;
  institution: string;
  accountType: string;
  /** Masked account number for display */
  accountNumber: string;
  balance: number;
  currency: "GBP";
  /** Unprocessed transactions waiting in the feed */
  transactionCount: number;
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
    accountType: "Current account",
    accountNumber: "•••• 4821",
    balance: gbp(18420.6),
    currency: "GBP",
    transactionCount: 12,
    path: "/spend/banking/barclays-current",
    transactions: [
      {
        id: "bar-1",
        date: formatDDMMMYYYY(mockDaysAgo(0)),
        description: "Card payment — Waitrose Battersea",
        amount: -86.42,
        status: "unprocessed",
      },
      {
        id: "bar-2",
        date: formatDDMMMYYYY(mockDaysAgo(0)),
        description: "Direct debit — British Gas",
        amount: -214.18,
        status: "unprocessed",
      },
      {
        id: "bar-3",
        date: formatDDMMMYYYY(mockDaysAgo(1)),
        description: "Faster payment from Canny Cakes Ltd",
        amount: 523.14,
        status: "unprocessed",
      },
      {
        id: "bar-4",
        date: formatDDMMMYYYY(mockDaysAgo(1)),
        description: "Card payment — Booker Wholesale",
        amount: -412.9,
        status: "unprocessed",
      },
      {
        id: "bar-5",
        date: formatDDMMMYYYY(mockDaysAgo(2)),
        description: "Standing order — Rent unit 4",
        amount: -2850.0,
        status: "unprocessed",
      },
      {
        id: "bar-6",
        date: formatDDMMMYYYY(mockDaysAgo(2)),
        description: "Card payment — Tesco Fuel",
        amount: -68.2,
        status: "unprocessed",
      },
      {
        id: "bar-7",
        date: formatDDMMMYYYY(mockDaysAgo(3)),
        description: "Faster payment — Flour & Co Supplies",
        amount: -640.0,
        status: "unprocessed",
      },
      {
        id: "bar-8",
        date: formatDDMMMYYYY(mockDaysAgo(3)),
        description: "Card payment — Pret A Manger",
        amount: -12.45,
        status: "unprocessed",
      },
      {
        id: "bar-9",
        date: formatDDMMMYYYY(mockDaysAgo(4)),
        description: "Direct debit — Sage Business Cloud",
        amount: -79.0,
        status: "unprocessed",
      },
      {
        id: "bar-10",
        date: formatDDMMMYYYY(mockDaysAgo(4)),
        description: "Card payment — Amazon Business",
        amount: -156.33,
        status: "unprocessed",
      },
      {
        id: "bar-11",
        date: formatDDMMMYYYY(mockDaysAgo(5)),
        description: "Faster payment from Harvest Kitchen",
        amount: 890.0,
        status: "unprocessed",
      },
      {
        id: "bar-12",
        date: formatDDMMMYYYY(mockDaysAgo(5)),
        description: "Card payment — Costa Coffee",
        amount: -8.6,
        status: "unprocessed",
      },
      {
        id: "bar-13",
        date: formatDDMMMYYYY(mockDaysAgo(6)),
        description: "Salary transfer — Harper Stone",
        amount: -3200.0,
        status: "matched",
      },
      {
        id: "bar-14",
        date: formatDDMMMYYYY(mockDaysAgo(7)),
        description: "Faster payment from Borough Market stall",
        amount: 1240.5,
        status: "matched",
      },
    ],
  },
  {
    id: "starling-current",
    name: "Starling Business",
    institution: "Starling Bank",
    accountType: "Current account",
    accountNumber: "•••• 9173",
    balance: gbp(3264.18),
    currency: "GBP",
    transactionCount: 4,
    path: "/spend/banking/starling-current",
    transactions: [
      {
        id: "star-1",
        date: formatDDMMMYYYY(mockDaysAgo(0)),
        description: "Card payment — Uber Eats",
        amount: -24.9,
        status: "unprocessed",
      },
      {
        id: "star-2",
        date: formatDDMMMYYYY(mockDaysAgo(1)),
        description: "Faster payment — Packaging Hub Ltd",
        amount: -188.4,
        status: "unprocessed",
      },
      {
        id: "star-3",
        date: formatDDMMMYYYY(mockDaysAgo(2)),
        description: "Interest credit",
        amount: 4.12,
        status: "unprocessed",
      },
      {
        id: "star-4",
        date: formatDDMMMYYYY(mockDaysAgo(3)),
        description: "Card payment — Apple App Store",
        amount: -9.99,
        status: "unprocessed",
      },
      {
        id: "star-5",
        date: formatDDMMMYYYY(mockDaysAgo(8)),
        description: "Transfer from Barclays Business Current",
        amount: 1500.0,
        status: "matched",
      },
    ],
  },
  {
    id: "amex-card",
    name: "American Express",
    institution: "American Express",
    accountType: "Credit card",
    accountNumber: "•••• 1004",
    balance: gbp(-1248.72),
    currency: "GBP",
    transactionCount: 1,
    path: "/spend/banking/amex-card",
    transactions: [
      {
        id: "amex-1",
        date: formatDDMMMYYYY(mockDaysAgo(1)),
        description: "Card payment — Hotel Booking.com",
        amount: -186.0,
        status: "unprocessed",
      },
      {
        id: "amex-2",
        date: formatDDMMMYYYY(mockDaysAgo(9)),
        description: "Card payment — Dell Technologies",
        amount: -1062.72,
        status: "matched",
      },
    ],
  },
];

export function getBankAccountById(id: string | undefined) {
  if (!id) return undefined;
  return BANK_ACCOUNTS.find((account) => account.id === id);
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
