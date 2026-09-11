import { useMemo } from "react";
import {
  getCombinedBankAccount,
  type BankAccountDetail,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import type { BankReviewTransaction } from "../../data/bankReviewWorkflowData";
import { useBankTransactions } from "../../context/BankTransactionsContext";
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
  /** Exact reviewed bank rows rendered through the same Posted table. */
  reviewedTransactions?: BankAccountTransaction[];
  /**
   * When true, show the live Posted feed — same component + styles as
   * Banking → Posted.
   */
  usePostedTransactions?: boolean;
  /**
   * When true, show the live Pending feed — same component + styles as
   * Banking → Pending.
   */
  usePendingTransactions?: boolean;
  /** Selectable rows for picking a match — shown on Pending with checkboxes. */
  matchCandidates?: BankAccountTransaction[];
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

/** Preserve the live row content while presenting it as processed in this read-only canvas. */
function toReviewedRowShape(transaction: BankAccountTransaction): BankAccountTransaction {
  return {
    ...transaction,
    status: "matched",
    matchingStatus: "Full match",
  };
}

/**
 * Lift-and-shift of Banking → Posted: same BankTransactionTable, same CSS
 * (via bank-accounts-page--v1 embed), so the canvas list looks identical.
 */
export function BankReviewTransactionTable({
  caption,
  transactions = [],
  reviewedTransactions = [],
  usePostedTransactions = false,
  usePendingTransactions = false,
  matchCandidates = [],
  selectedTransactionIds,
  onTransactionSelectionChange,
  onVisibleTransactionSelectionChange,
}: BankReviewTransactionTableProps) {
  const {
    transactions: sharedTransactions,
    postTransaction,
    undoTransaction,
  } = useBankTransactions();

  const account = useMemo((): BankAccountDetail => {
    const base = getCombinedBankAccount();
    const sharedById = new Map(
      sharedTransactions.map((transaction) => [transaction.id, transaction]),
    );
    const liveTransactions = base.transactions.map((transaction) => ({
      ...transaction,
      ...sharedById.get(transaction.id),
      sourceAccountName: transaction.sourceAccountName,
    }));
    const liveById = new Map(
      liveTransactions.map((transaction) => [transaction.id, transaction]),
    );
    const rows = matchCandidates.length > 0
      ? matchCandidates.map((transaction) => liveById.get(transaction.id) ?? transaction)
      : usePostedTransactions
        ? liveTransactions.filter((transaction) => transaction.status === "matched")
        : usePendingTransactions
          ? liveTransactions.filter((transaction) => transaction.status === "unprocessed")
        : reviewedTransactions.length > 0
          ? reviewedTransactions
              .map((transaction) => liveById.get(transaction.id) ?? transaction)
              .filter((transaction) => transaction.status === "matched")
              .map(toReviewedRowShape)
          : transactions.map(toPostedRowShape);

    return {
      ...base,
      id: matchCandidates.length > 0
        ? "bank-review-match-candidates"
        : usePostedTransactions
          ? "bank-review-posted-feed"
          : usePendingTransactions
            ? "bank-review-pending-feed"
          : reviewedTransactions.length > 0
            ? "bank-review-reviewed-feed"
            : `bank-review-history-${caption}`,
      transactions: rows,
    };
  }, [
    caption,
    matchCandidates,
    reviewedTransactions,
    sharedTransactions,
    transactions,
    usePendingTransactions,
    usePostedTransactions,
  ]);

  if (!account.transactions.length) return null;

  return (
    <section
      className="sage-copilot-bank-review__lines bank-accounts-page bank-accounts-page--v1 bank-accounts-page--embed"
      aria-label={caption}
    >
      <BankTransactionTable
        account={account}
        activeTab={matchCandidates.length > 0 || usePendingTransactions ? "pending" : "posted"}
        isVisible
        onTransactionPosted={postTransaction}
        onTransactionUndone={undoTransaction}
        filters={EMPTY_FILTERS}
        selectionAlwaysVisible={matchCandidates.length > 0}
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
