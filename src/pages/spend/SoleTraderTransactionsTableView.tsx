import { useMemo, useState } from "react";
import {
  getAccountantModeStep,
  hasTransactionCategoryValue,
  isAccountantModeTransactionReviewed,
} from "../../data/accountantModeSteps";
import { getCombinedBankAccount } from "../../data/bankAccountsData";
import { useBankTransactions } from "../../context/BankTransactionsContext";
import AccountantStepTable from "../../components/bank-account/AccountantStepTable";
import { EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS } from "../../components/bank-account/bankTransactionColumns";
import "./bank-accounts.css";

/**
 * Table body only — sits under the sole-trader Transactions filter tile.
 * Toolbar, Draft/Completed, and auto-categorisation stay in SoleTraderTransactionCardView.
 */
export default function SoleTraderTransactionsTablePanel() {
  const combinedAccount = getCombinedBankAccount();
  const { transactions: sharedTransactions, postTransaction } = useBankTransactions();
  const transactions = useMemo(
    () => sharedTransactions.map((transaction) => ({ ...transaction })),
    [sharedTransactions],
  );

  const [stepReviewState] = useState<"requires-review" | "reviewed">("requires-review");
  const [stepCategoryOverrides, setStepCategoryOverrides] = useState<
    Readonly<Record<string, string>>
  >({});
  const [stepSelectedIds, setStepSelectedIds] = useState<ReadonlySet<string>>(() => new Set());

  const activeStepId = "complete-data" as const;
  const accountantStep = getAccountantModeStep(activeStepId);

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

  return (
    <div
      className="transactions-page__table sole-trader-transactions-table-panel"
      role="region"
      aria-label="Transactions table"
    >
      <div className="accountant-step-layout">
        <div className="accountant-step-layout__table">
          <AccountantStepTable
            step={accountantStep}
            transactions={reviewStateTransactions}
            accountName={combinedAccount.name}
            showBankAccount
            ledgerAccounts={false}
            hiddenColumns={EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS}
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
  );
}
