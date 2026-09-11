import { Tile } from "carbon-react/lib/components/tile";
import type { BankAccountTransaction } from "../../data/bankAccountsData";

type AccountantReconciliationTotalsProps = {
  transactions: readonly BankAccountTransaction[];
  /** Rows ticked off against the bank statement. */
  reconciledIds: ReadonlySet<string>;
  /** Balance the bank says the account holds — what reconciliation aims at. */
  targetBalance: number;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

function sum(transactions: readonly BankAccountTransaction[]) {
  return transactions.reduce((total, transaction) => total + transaction.amount, 0);
}

/**
 * Reconciliation summary, alongside the table it describes: where the period
 * started, what moved, and how far the ticked-off rows are from the bank.
 */
export default function AccountantReconciliationTotals({
  transactions,
  reconciledIds,
  targetBalance,
}: AccountantReconciliationTotalsProps) {
  const received = sum(transactions.filter((transaction) => transaction.amount > 0));
  const paid = Math.abs(sum(transactions.filter((transaction) => transaction.amount < 0)));
  // Work backwards from the bank's balance to where the period started.
  const startingBalance = targetBalance - (received - paid);
  const reconciledBalance =
    startingBalance + sum(transactions.filter((transaction) => reconciledIds.has(transaction.id)));
  const difference = targetBalance - reconciledBalance;

  return (
    <div className="accountant-reconciliation-totals">
      <Tile roundness="large" p={0}>
        <dl className="accountant-reconciliation-totals__list">
          {/* What the period started with and what moved through it. */}
          <div className="accountant-reconciliation-totals__stack">
            <div className="accountant-reconciliation-totals__figure accountant-reconciliation-totals__figure--strong">
              <dt>Starting Balance</dt>
              <dd>{formatCurrency(startingBalance)}</dd>
            </div>
            <div className="accountant-reconciliation-totals__figure">
              <dt>Total Received</dt>
              <dd>{formatCurrency(received)}</dd>
            </div>
            <div className="accountant-reconciliation-totals__figure">
              <dt>Total Paid</dt>
              <dd>{formatCurrency(paid)}</dd>
            </div>
          </div>

          {/* What that adds up to, against what the bank says. */}
          <div className="accountant-reconciliation-totals__stack accountant-reconciliation-totals__stack--result">
            <div className="accountant-reconciliation-totals__figure accountant-reconciliation-totals__figure--strong">
              <dt>Reconciled Balance</dt>
              <dd>{formatCurrency(reconciledBalance)}</dd>
            </div>
            <div className="accountant-reconciliation-totals__figure">
              <dt>Target Balance</dt>
              <dd>{formatCurrency(targetBalance)}</dd>
            </div>
            <div
              className={`accountant-reconciliation-totals__figure accountant-reconciliation-totals__figure--strong${
                difference === 0 ? " accountant-reconciliation-totals__figure--settled" : ""
              }`}
            >
              <dt>Difference</dt>
              <dd>{formatCurrency(difference)}</dd>
            </div>
          </div>
        </dl>

      </Tile>

    </div>
  );
}
