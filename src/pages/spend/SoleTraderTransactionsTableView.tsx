import { useMemo, useState } from "react";
import {
  getAccountantModeStep,
  getAccountantModeStepToggleLabels,
  hasTransactionCategoryValue,
  isAccountantModeTransactionReviewed,
} from "../../data/accountantModeSteps";
import { getCombinedBankAccount } from "../../data/bankAccountsData";
import { useBankTransactions } from "../../context/BankTransactionsContext";
import AccountantStepTable, {
  accountantStepHideableColumnOptions,
  resolveAccountantStepColumns,
} from "../../components/bank-account/AccountantStepTable";
import AccountantStepTableToolbar from "../../components/bank-account/AccountantStepTableToolbar";
import { EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS } from "../../components/bank-account/bankTransactionColumns";
import ReviewWithCopilotButton from "../../components/bank-account/ReviewWithCopilotButton";
import "./bank-accounts.css";

/**
 * Sole-trader transactions table — same AccountantStepTable presentation as Period review
 * Complete transactions (category dropdown only, no Create/Match workflow).
 */
export default function SoleTraderTransactionsTableView() {
  const combinedAccount = getCombinedBankAccount();
  const { transactions: sharedTransactions, postTransaction } = useBankTransactions();
  const transactions = useMemo(
    () => sharedTransactions.map((transaction) => ({ ...transaction })),
    [sharedTransactions],
  );

  const [stepReviewState, setStepReviewState] = useState<"requires-review" | "reviewed">(
    "requires-review",
  );
  const [stepCategoryOverrides, setStepCategoryOverrides] = useState<
    Readonly<Record<string, string>>
  >({});
  const [stepSearchQuery, setStepSearchQuery] = useState("");
  const [stepHiddenColumns, setStepHiddenColumns] = useState(EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS);
  const [stepSelectedIds, setStepSelectedIds] = useState<ReadonlySet<string>>(() => new Set());

  const activeStepId = "complete-data" as const;
  const accountantStep = getAccountantModeStep(activeStepId);
  const stepToggleLabels = getAccountantModeStepToggleLabels(activeStepId);

  const pendingTransactionCount = transactions.filter(
    (transaction) => transaction.status === "unprocessed",
  ).length;
  const postedTransactionCount = transactions.filter(
    (transaction) => transaction.status === "matched",
  ).length;

  const reviewStateTransactions = useMemo(
    () =>
      transactions.filter(
        (transaction) =>
          isAccountantModeTransactionReviewed(
            activeStepId,
            transaction,
            new Set(),
            "bank-transactions",
          ) === (stepReviewState === "reviewed"),
      ),
    [stepReviewState, transactions],
  );

  const visibleStepTransactions = useMemo(() => {
    const query = stepSearchQuery.trim().toLowerCase();
    if (!query) return reviewStateTransactions;
    return reviewStateTransactions.filter((transaction) =>
      transaction.description.toLowerCase().includes(query),
    );
  }, [reviewStateTransactions, stepSearchQuery]);

  const stepColumnOptions = useMemo(
    () =>
      accountantStepHideableColumnOptions(
        resolveAccountantStepColumns(accountantStep, {
          showBankAccountColumn: true,
          transactions: visibleStepTransactions,
          showRowActions: true,
        }),
        false,
      ),
    [accountantStep, visibleStepTransactions],
  );

  const reviewStateToggle = (
    <div
      className="bank-account-status-control bank-account-status-control--pair bank-account-status-control--index-0 bank-transaction-row__mode"
      role="group"
      aria-label="Filter by review state"
    >
      <button
        type="button"
        aria-pressed={stepReviewState === "requires-review"}
        onClick={() => {
          setStepReviewState("requires-review");
          setStepSelectedIds(new Set());
        }}
      >
        {stepToggleLabels.outstanding}
      </button>
      <button
        type="button"
        aria-pressed={stepReviewState === "reviewed"}
        onClick={() => {
          setStepReviewState("reviewed");
          setStepSelectedIds(new Set());
        }}
      >
        {stepToggleLabels.done}
      </button>
    </div>
  );

  return (
    <div className="bank-accounts-page bank-accounts-page--embed">
      <div className="bank-accounts-page__tabs">
        <div className="bank-accounts-page__tabs-bar">
          {reviewStateToggle}
          <div className="bank-accounts-page__tabs-bar-actions">
            <AccountantStepTableToolbar
              searchQuery={stepSearchQuery}
              onSearchChange={setStepSearchQuery}
              onOpenFilters={() => undefined}
              activeFilterCount={0}
              columnOptions={stepColumnOptions}
              hiddenColumns={stepHiddenColumns}
              onHiddenColumnsChange={setStepHiddenColumns}
            />
            <ReviewWithCopilotButton
              remainingCount={pendingTransactionCount}
              processedCount={postedTransactionCount}
              prototypeOnly
            />
          </div>
        </div>

        <div className="bank-accounts-page__panel" role="region" aria-label="Transactions table">
          <div className="accountant-step-layout">
            <div className="accountant-step-layout__table">
              <AccountantStepTable
                step={accountantStep}
                transactions={visibleStepTransactions}
                accountName={combinedAccount.name}
                showBankAccount
                ledgerAccounts={false}
                hiddenColumns={stepHiddenColumns}
                completionLabel="Post"
                requireCategoryForCompletion
                blankCategory={stepReviewState === "requires-review"}
                showSelection={false}
                selectedIds={stepSelectedIds}
                onSelectedChange={(transactionId, selected) => {
                  setStepSelectedIds((current) => {
                    const next = new Set(current);
                    if (selected) next.add(transactionId);
                    else next.delete(transactionId);
                    return next;
                  });
                }}
                emptyMessage={
                  stepReviewState === "requires-review"
                    ? "Everything in this period has been reviewed."
                    : "Nothing has been posted in this period yet."
                }
                categoryOverrides={stepCategoryOverrides}
                onCategoryChange={(transactionId, category) =>
                  setStepCategoryOverrides((current) => ({ ...current, [transactionId]: category }))
                }
                onMarkRowReviewed={(transactionId) => {
                  const transaction = transactions.find((item) => item.id === transactionId);
                  if (!transaction) return;
                  const category =
                    stepCategoryOverrides[transactionId] ?? transaction.category ?? "";
                  if (!hasTransactionCategoryValue(category)) return;
                  postTransaction(transactionId, {
                    defaultProcessingMode: transaction.defaultProcessingMode ?? "create",
                    contact: transaction.contact,
                    category,
                    vatRate: transaction.vatRate,
                  });
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
