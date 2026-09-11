import {
  bankTransactionDateValue,
  getBankAccountById,
  getBankTransactionDisplayCategory,
  type BankAccountTabId,
  type BankAccountTransaction,
} from "../data/bankAccountsData";

export const ALL_BANK_ACCOUNTS_FILTER_VALUE = "all-accounts";

export type BankTransactionDirectionFilter = "all" | "in" | "out";

export type BankTransactionStatusFilter =
  | "ready-to-post"
  | "uncategorised"
  | "matched"
  | "categorised"
  | "posted"
  | "excluded";

export type BankTransactionFilters = {
  dateFrom: string;
  dateTo: string;
  direction: BankTransactionDirectionFilter;
  amountMin: string;
  amountMax: string;
  statuses: ReadonlySet<BankTransactionStatusFilter>;
  bankAccountId: string;
};

export const BANK_TRANSACTION_STATUS_OPTIONS: Record<
  BankAccountTabId,
  readonly { id: BankTransactionStatusFilter; label: string }[]
> = {
  pending: [
    { id: "ready-to-post", label: "Ready to post" },
    { id: "uncategorised", label: "Uncategorised" },
    { id: "matched", label: "Matched" },
    { id: "categorised", label: "Categorised" },
  ],
  posted: [{ id: "posted", label: "Posted" }],
  excluded: [{ id: "excluded", label: "Excluded" }],
};

export function createEmptyBankTransactionFilters(): BankTransactionFilters {
  return {
    dateFrom: "",
    dateTo: "",
    direction: "all",
    amountMin: "",
    amountMax: "",
    statuses: new Set(),
    bankAccountId: ALL_BANK_ACCOUNTS_FILTER_VALUE,
  };
}

export function cloneBankTransactionFilters(
  filters: BankTransactionFilters,
): BankTransactionFilters {
  return {
    ...filters,
    statuses: new Set(filters.statuses),
  };
}

/** Number of filter sections in use, for the compact trigger badge. */
export function countActiveBankTransactionFilters(filters: BankTransactionFilters) {
  return [
    Boolean(filters.dateFrom || filters.dateTo),
    filters.direction !== "all",
    Boolean(filters.amountMin || filters.amountMax),
    filters.statuses.size > 0,
    filters.bankAccountId !== ALL_BANK_ACCOUNTS_FILTER_VALUE,
  ].filter(Boolean).length;
}

function datePartsToValue(day: number, month: number, year: number) {
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    return null;
  }
  return date.getTime();
}

/** Carbon emits UK-formatted dates while seeded transactions use `DD MMM YY`. */
export function bankFilterDateValue(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return datePartsToValue(
      Number(isoMatch[3]),
      Number(isoMatch[2]),
      Number(isoMatch[1]),
    );
  }

  const ukMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (ukMatch) {
    return datePartsToValue(
      Number(ukMatch[1]),
      Number(ukMatch[2]),
      Number(ukMatch[3]),
    );
  }

  const displayDate = bankTransactionDateValue(trimmed);
  return displayDate || null;
}

export function bankFilterAmountValue(value: string) {
  if (!value.trim()) return null;
  const amount = Number(value.replace(/,/g, ""));
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function matchesStatus(
  transaction: BankAccountTransaction,
  status: BankTransactionStatusFilter,
) {
  const categorised = Boolean(getBankTransactionDisplayCategory(transaction));
  const readyToPost = transaction.matchingStatus === "Full match"
    || (
      categorised
      && Boolean(transaction.contact)
      && Boolean(transaction.vatRate)
    );

  switch (status) {
    case "ready-to-post":
      return readyToPost;
    case "uncategorised":
      return !categorised;
    case "matched":
      return transaction.matchingStatus === "Full match"
        || transaction.matchingStatus === "Partial match";
    case "categorised":
      return categorised;
    case "posted":
      return transaction.status === "matched";
    case "excluded":
      return transaction.status === "excluded";
  }
}

export function transactionMatchesBankFilters(
  transaction: BankAccountTransaction,
  filters: BankTransactionFilters,
) {
  if (filters.bankAccountId !== ALL_BANK_ACCOUNTS_FILTER_VALUE) {
    const account = getBankAccountById(filters.bankAccountId);
    if (account && transaction.sourceAccountName !== account.name) return false;
  }

  if (filters.direction === "in" && transaction.amount <= 0) return false;
  if (filters.direction === "out" && transaction.amount >= 0) return false;

  const transactionDate = bankTransactionDateValue(transaction.date);
  const dateFrom = bankFilterDateValue(filters.dateFrom);
  const dateTo = bankFilterDateValue(filters.dateTo);
  if (dateFrom !== null && transactionDate < dateFrom) return false;
  if (dateTo !== null && transactionDate > dateTo) return false;

  const absoluteAmount = Math.abs(transaction.amount);
  const amountMin = bankFilterAmountValue(filters.amountMin);
  const amountMax = bankFilterAmountValue(filters.amountMax);
  if (amountMin !== null && absoluteAmount < amountMin) return false;
  if (amountMax !== null && absoluteAmount > amountMax) return false;

  if (
    filters.statuses.size > 0
    && !Array.from(filters.statuses).some((status) => matchesStatus(transaction, status))
  ) {
    return false;
  }

  return true;
}
