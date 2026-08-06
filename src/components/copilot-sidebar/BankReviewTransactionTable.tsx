import { useMemo } from "react";
import {
  getCombinedBankAccount,
  getPostedBankTransactions,
  type BankAccountDetail,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import type { BankReviewTransaction } from "../../data/bankReviewWorkflowData";
import {
  createEmptyBankTransactionFilters,
  type BankTransactionFilters,
} from "../../utils/bankTransactionFilters";
import BankTransactionTable from "../bank-account/BankTransactionTable";
import "../../pages/spend/bank-accounts.css";

/** Stable empty filters — avoids resetting the pager on every canvas render. */
const EMPTY_FILTERS: BankTransactionFilters = createEmptyBankTransactionFilters();

type BankReviewTransactionTableProps = {
  caption: string;
  /** One-off history rows for a focused question (hotel spend, prior DDs, …). */
  transactions?: BankReviewTransaction[];
  /**
   * When true, show the live Posted feed — same component + styles as
   * Banking → Posted.
   */
  usePostedTransactions?: boolean;
  selectedTransactionIds: ReadonlySet<string>;
  onTransactionSelectionChange: (transactionId: string, selected: boolean) => void;
  onVisibleTransactionSelectionChange: (transactionIds: string[], selected: boolean) => void;
};

/** Map a slim review-history line onto the Posted row shape. */
function toPostedRowShape(transaction: BankReviewTransaction): BankAccountTransaction {
  return {
    id: transaction.id,
    date: transaction.date,
    description: transaction.description,
    merchantName: transaction.description,
    merchantType: transaction.category,
    amount: transaction.amountValue,
    status: "matched",
    defaultProcessingMode: "create",
    category: transaction.category,
    matchingStatus: "Full match",
    contact: transaction.description,
    vatRate: "Standard 20%",
  };
}

/**
 * Lift-and-shift of Banking → Posted: same BankTransactionTable, same CSS
 * (via bank-accounts-page--v1 embed), so the canvas list looks identical.
 */
export function BankReviewTransactionTable({
  caption,
  transactions = [],
  usePostedTransactions = false,
  selectedTransactionIds,
  onTransactionSelectionChange,
  onVisibleTransactionSelectionChange,
}: BankReviewTransactionTableProps) {
  const account = useMemo((): BankAccountDetail => {
    const rows = usePostedTransactions
      ? getPostedBankTransactions()
      : transactions.map(toPostedRowShape);
    const base = getCombinedBankAccount();

    return {
      ...base,
      id: usePostedTransactions
        ? "bank-review-posted-feed"
        : `bank-review-history-${caption}`,
      transactions: rows,
    };
  }, [caption, transactions, usePostedTransactions]);

  if (!account.transactions.length) return null;

  return (
    <section
      className="sage-copilot-bank-review__lines bank-accounts-page bank-accounts-page--v1 bank-accounts-page--embed"
      aria-label={caption}
    >
      <BankTransactionTable
        account={account}
        activeTab="posted"
        isVisible
        // PROTOTYPE: canvas is a read-through of Posted — undo is visual only here.
        onTransactionPosted={() => {}}
        onTransactionUndone={() => {}}
        filters={EMPTY_FILTERS}
        selectedTransactionIds={selectedTransactionIds}
        onTransactionSelectionChange={(transaction, selected) =>
          onTransactionSelectionChange(transaction.id, selected)}
        onVisibleTransactionSelectionChange={(visibleTransactions, selected) =>
          onVisibleTransactionSelectionChange(
            visibleTransactions.map((transaction) => transaction.id),
            selected,
          )}
      />
    </section>
  );
}
