import { useState } from "react";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import Pager from "carbon-react/lib/components/pager";
import Pill from "carbon-react/lib/components/pill";
import {
  formatBankAmount,
  type BankAccountDetail,
  type BankAccountTabId,
  type BankAccountTransaction,
  type BankTransactionPostUpdates,
} from "../../data/bankAccountsData";
import BankTransactionEditorRow from "./BankTransactionEditorRow";
import BankTransactionPostedRow from "./BankTransactionPostedRow";
import MerchantIdentity from "./MerchantIdentity";

const PAGE_SIZE = 8;

type BankTransactionTableProps = {
  account: BankAccountDetail;
  activeTab: BankAccountTabId;
  isVisible: boolean;
  onTransactionPosted: (
    transactionId: string,
    updates: BankTransactionPostUpdates,
  ) => void;
  onTransactionUndone: (transactionId: string) => void;
};

function transactionsForTab(account: BankAccountDetail, activeTab: BankAccountTabId) {
  const status = activeTab === "pending"
    ? "unprocessed"
    : activeTab === "posted"
      ? "matched"
      : "excluded";
  return account.transactions.filter((transaction) => transaction.status === status);
}

function TransactionStatus({ transaction }: { transaction: BankAccountTransaction }) {
  if (transaction.status === "matched") return <Pill colorVariant="positive">Posted</Pill>;
  if (transaction.status === "excluded") return <Pill colorVariant="neutral">Excluded</Pill>;
  const color = transaction.matchingStatus === "Full match" ? "positive" : "warning";
  return <Pill colorVariant={color}>{transaction.matchingStatus ?? "Needs details"}</Pill>;
}

export default function BankTransactionTable({
  account,
  activeTab,
  isVisible,
  onTransactionPosted,
  onTransactionUndone,
}: BankTransactionTableProps) {
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());

  const transactions = transactionsForTab(account, activeTab);

  if (!isVisible) return null;

  const start = (page - 1) * PAGE_SIZE;
  const visibleTransactions = transactions.slice(start, start + PAGE_SIZE);
  const usesWorkflowColumns = activeTab === "pending" || activeTab === "posted";
  const allVisibleSelected = visibleTransactions.length > 0
    && visibleTransactions.every((transaction) => selectedIds.has(transaction.id));

  const toggleAllVisible = (checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      visibleTransactions.forEach((transaction) => {
        if (checked) next.add(transaction.id);
        else next.delete(transaction.id);
      });
      return next;
    });
  };

  return (
    <div className="bank-transactions">
      {transactions.length ? (
        <>
          <div className="bank-transactions__selection-labels">
            <span id={`bank-select-all-${account.id}-label`}>Select all visible transactions</span>
          </div>
          <div className={usesWorkflowColumns
            ? `bank-transactions__table bank-transactions__table--workflow${activeTab === "posted"
              ? " bank-transactions__table--posted"
              : ""}`
            : "bank-transactions__table"}
          >
            <FlatTable caption={`${activeTab} transactions`} colorTheme="transparent-base" size="medium">
              <FlatTableHead>
                <FlatTableRow>
                  {activeTab === "pending" ? (
                    <FlatTableCheckbox
                      as="th"
                      checked={allVisibleSelected}
                      onChange={(event) => toggleAllVisible(event.target.checked)}
                      ariaLabelledBy={`bank-select-all-${account.id}-label`}
                      id={`bank-select-all-${account.id}`}
                    />
                  ) : null}
                  <FlatTableHeader align="left">Merchant</FlatTableHeader>
                  <FlatTableHeader align="right">Amount</FlatTableHeader>
                  <FlatTableHeader align="left">Date</FlatTableHeader>
                  {usesWorkflowColumns ? (
                    <>
                      <FlatTableHeader align="left">Match or Create</FlatTableHeader>
                      <FlatTableHeader align="left">Contact</FlatTableHeader>
                      <FlatTableHeader align="left">Category</FlatTableHeader>
                      <FlatTableHeader align="left">VAT rate</FlatTableHeader>
                      <FlatTableHeader align="right">Action</FlatTableHeader>
                    </>
                  ) : (
                    <>
                      <FlatTableHeader align="left">Status</FlatTableHeader>
                      <FlatTableHeader align="left">Category</FlatTableHeader>
                    </>
                  )}
                </FlatTableRow>
              </FlatTableHead>
              <FlatTableBody>
                {visibleTransactions.map((transaction) => activeTab === "pending" ? (
                  <BankTransactionEditorRow
                    key={transaction.id}
                    transaction={transaction}
                    selected={selectedIds.has(transaction.id)}
                    onSelectedChange={(selected) => setSelectedIds((current) => {
                      const next = new Set(current);
                      if (selected) next.add(transaction.id);
                      else next.delete(transaction.id);
                      return next;
                    })}
                    onPosted={(updates) => onTransactionPosted(transaction.id, updates)}
                  />
                ) : activeTab === "posted" ? (
                  <BankTransactionPostedRow
                    key={transaction.id}
                    transaction={transaction}
                    onUndo={() => onTransactionUndone(transaction.id)}
                  />
                ) : (
                  <FlatTableRow key={transaction.id}>
                    <FlatTableCell><MerchantIdentity transaction={transaction} /></FlatTableCell>
                    <FlatTableCell align="right">
                      <span className="bank-transaction-row__amount">
                        {formatBankAmount(transaction.amount)}
                      </span>
                    </FlatTableCell>
                    <FlatTableCell>
                      <span className="bank-transaction-row__date">{transaction.date}</span>
                    </FlatTableCell>
                    <FlatTableCell><TransactionStatus transaction={transaction} /></FlatTableCell>
                    <FlatTableCell>{transaction.category ?? "Uncategorised"}</FlatTableCell>
                  </FlatTableRow>
                ))}
              </FlatTableBody>
            </FlatTable>
          </div>

          {transactions.length > PAGE_SIZE ? (
            <div className="bank-transactions__pager">
              <Pager
                currentPage={page}
                totalRecords={transactions.length}
                pageSize={PAGE_SIZE}
                onPagination={(nextPage) => setPage(nextPage)}
                showPageSizeSelection={false}
                showPageSizeLabelBefore={false}
                showPageSizeLabelAfter={false}
              />
            </div>
          ) : null}
        </>
      ) : (
        <div className="bank-transactions__empty">
          <h2>No {activeTab} transactions</h2>
          <p>Transactions will appear here when their status changes.</p>
        </div>
      )}
    </div>
  );
}
