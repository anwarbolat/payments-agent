import { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import { APP_SHELL_FLAT_TABLE_PROPS } from "../list-page/appShellFlatTableProps";
import "../list-page/list-page.css";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pager from "carbon-react/lib/components/pager";
import {
  IconChevronDown,
  IconChevronUp,
  IconSelector,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { getLedgerAccountLabel } from "../../data/ledgerAccountsData";
import {
  bankTransactionDateValue,
  formatBankAmount,
  getBankTransactionDisplayCategory,
  type BankAccountDetail,
  type BankAccountTabId,
  type BankAccountTransaction,
  type BankTransactionPostUpdates,
} from "../../data/bankAccountsData";
import {
  countActiveBankTransactionFilters,
  transactionMatchesBankFilters,
  type BankTransactionFilters,
} from "../../utils/bankTransactionFilters";
import usePagerTablerIcons from "../../hooks/usePagerTablerIcons";
import ShellIcon from "../product-shell/ShellIcon";
import BankTransactionBulkRow from "./BankTransactionBulkRow";
import BankTransactionEditorRow from "./BankTransactionEditorRow";
import BankTransactionPostedRow from "./BankTransactionPostedRow";
import MerchantIdentity from "./MerchantIdentity";
import {
  EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
  HIDDEN_BANK_TRANSACTION_COLUMN_ROLE,
  type BankTransactionColumnId,
} from "./bankTransactionColumns";

const PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100].map((size) => ({
  id: String(size),
  name: size,
}));

type SortColumn = "merchant" | "amount" | "date" | "category" | "contact";
type SortDirection = "asc" | "desc";

type BankTransactionTableProps = {
  account: BankAccountDetail;
  activeTab: BankAccountTabId;
  isVisible: boolean;
  onTransactionPosted: (
    transactionId: string,
    updates: BankTransactionPostUpdates,
  ) => void;
  onTransactionExcluded?: (transactionId: string) => void;
  onTransactionUndone: (transactionId: string) => void;
  /** Case-insensitive match across merchant, contact, category, date, amount. */
  searchQuery?: string;
  /** Applied date, direction, absolute amount, and status filters. */
  filters: BankTransactionFilters;
  /** Optional data columns hidden by the table settings control. */
  hiddenColumns?: ReadonlySet<BankTransactionColumnId>;
  /** Attachments is opt-in — only the Transactions page chrome asks for it. */
  showAttachments?: boolean;
  /** Client's Incomplete list starts each category empty. */
  blankCategory?: boolean;
  /** Business owners complete a transaction; accountants review it. */
  completionLabel?: string;
  /** Transactions page: plain, wide category picker with no Copilot extras. */
  simplifiedCategory?: boolean;
  /** Accountants post to a nominal code; owners pick a plain category. */
  ledgerAccounts?: boolean;
  /** Extra row-menu items — the step's batch actions, for one row. */
  rowActions?: readonly {
    id: string;
    label: string;
    onClick: (transactionId: string) => void;
  }[];
  /** Steps with no line action hide the row's button and menu entirely. */
  showRowActions?: boolean;
  /** Match invoices: the row's action is finding the match. */
  matchAction?: boolean;
  /** Whether a match has to add up to the bank line, or just name documents. */
  matchRequiresAmount?: boolean;
  /** Match invoices: show the invoice being matched instead of the bank line. */
  showInvoiceColumns?: boolean;
  /** Optional controlled selection for Posted rows, used by contextual canvases. */
  selectedTransactionIds?: ReadonlySet<string>;
  onTransactionSelectionChange?: (
    transaction: BankAccountTransaction,
    selected: boolean,
  ) => void;
  onVisibleTransactionSelectionChange?: (
    transactions: BankAccountTransaction[],
    selected: boolean,
  ) => void;
  /** Approved DS bulk mode: reveal selection and hide row-level actions. */
  selectionModeActive?: boolean;
  /** Keep row and header checkboxes visible before the first selection. */
  selectionAlwaysVisible?: boolean;
  onSelectionContextChange?: (context: {
    allTransactionIds: string[];
    visibleTransactionIds: string[];
  }) => void;
};

type SortableHeaderProps = {
  label: string;
  /** Also the CSS column key, so widths stop depending on cell position. */
  column: SortColumn;
  activeColumn: SortColumn | null;
  direction: SortDirection;
  align?: "left" | "right";
  /** Letter sorts use A–Z icons; amount/date use number icons. */
  sortKind?: "letters" | "numbers";
  hidden?: boolean;
  onSort: (column: SortColumn) => void;
};

const TEXT_COMPARE_OPTIONS: Intl.CollatorOptions = {
  sensitivity: "base",
  numeric: true,
};

/** A–Z / Z–A for labels. Empty values stay at the bottom in both directions. */
function compareText(left: string, right: string, direction: SortDirection): number {
  const leftValue = left.trim();
  const rightValue = right.trim();
  const leftEmpty = leftValue.length === 0;
  const rightEmpty = rightValue.length === 0;

  if (leftEmpty && rightEmpty) return 0;
  if (leftEmpty) return 1;
  if (rightEmpty) return -1;

  const result = leftValue.localeCompare(rightValue, "en-GB", TEXT_COMPARE_OPTIONS);
  return direction === "asc" ? result : -result;
}

function compareTransactions(
  left: BankAccountTransaction,
  right: BankAccountTransaction,
  column: SortColumn,
  direction: SortDirection,
): number {
  switch (column) {
    case "merchant":
      return compareText(left.merchantName, right.merchantName, direction);
    case "contact":
      return compareText(left.contact ?? "", right.contact ?? "", direction);
    case "category":
      return compareText(
        getBankTransactionDisplayCategory(left),
        getBankTransactionDisplayCategory(right),
        direction,
      );
    case "amount": {
      // Asc = lowest to highest (most money out → most money in).
      const result = left.amount - right.amount;
      return direction === "asc" ? result : -result;
    }
    case "date": {
      // Asc = oldest → newest.
      const result = bankTransactionDateValue(left.date) - bankTransactionDateValue(right.date);
      return direction === "asc" ? result : -result;
    }
    default:
      return 0;
  }
}

function sortIcon(
  column: SortColumn,
  activeColumn: SortColumn | null,
  direction: SortDirection,
): TablerIcon {
  if (activeColumn !== column) {
    return IconSelector;
  }
  return direction === "asc" ? IconChevronUp : IconChevronDown;
}

function sortStateLabel(
  column: SortColumn,
  activeColumn: SortColumn | null,
  direction: SortDirection,
  sortKind: "letters" | "numbers",
): string {
  if (activeColumn !== column) {
    return "";
  }
  if (sortKind === "letters") {
    return direction === "asc" ? ", A to Z" : ", Z to A";
  }
  if (column === "date") {
    return direction === "asc" ? ", oldest to newest" : ", newest to oldest";
  }
  return direction === "asc" ? ", lowest to highest" : ", highest to lowest";
}

/**
 * Compact sort control — icon slot is always reserved so toggling
 * asc/desc doesn’t nudge column widths.
 */
function SortableHeader({
  label,
  column,
  activeColumn,
  direction,
  align = "left",
  sortKind = "letters",
  hidden = false,
  onSort,
}: SortableHeaderProps) {
  const isActive = activeColumn === column;
  const stateLabel = sortStateLabel(column, activeColumn, direction, sortKind);

  return (
    <FlatTableHeader
      align={align}
      data-column={column}
      data-role={hidden ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE : undefined}
    >
      <button
        type="button"
        className={align === "right"
          ? "bank-transactions__sort-header bank-transactions__sort-header--end"
          : "bank-transactions__sort-header"}
        aria-label={`Sort by ${label}${stateLabel || ", currently unsorted"}`}
        onClick={() => onSort(column)}
      >
        <span className="bank-transactions__sort-header-label">{label}</span>
        <span
          className={isActive
            ? "bank-transactions__sort-header-icon bank-transactions__sort-header-icon--active"
            : "bank-transactions__sort-header-icon"}
          aria-hidden="true"
        >
          <ShellIcon
            icon={sortIcon(column, activeColumn, direction)}
            size={14}
          />
        </span>
      </button>
    </FlatTableHeader>
  );
}

function transactionsForTab(account: BankAccountDetail, activeTab: BankAccountTabId) {
  const status = activeTab === "pending"
    ? "unprocessed"
    : activeTab === "posted"
      ? "matched"
      : "excluded";
  return account.transactions.filter((transaction) => transaction.status === status);
}

function transactionMatchesSearch(
  transaction: BankAccountTransaction,
  searchQuery: string,
): boolean {
  const query = searchQuery.trim().toLowerCase();
  if (!query) return true;

  const haystack = [
    transaction.merchantName,
    transaction.description,
    transaction.contact ?? "",
    getBankTransactionDisplayCategory(transaction),
    transaction.date,
    transaction.matchingStatus ?? "",
    formatBankAmount(transaction.amount),
    String(Math.abs(transaction.amount)),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

export default function BankTransactionTable({
  account,
  activeTab,
  isVisible,
  onTransactionPosted,
  onTransactionExcluded,
  onTransactionUndone,
  searchQuery = "",
  filters,
  hiddenColumns: hiddenColumnsProp = EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
  showAttachments = false,
  blankCategory = false,
  completionLabel,
  simplifiedCategory = false,
  ledgerAccounts = false,
  rowActions,
  showRowActions = true,
  matchAction = false,
  matchRequiresAmount = true,
  showInvoiceColumns = false,
  selectedTransactionIds,
  onTransactionSelectionChange,
  onVisibleTransactionSelectionChange,
  selectionModeActive = false,
  selectionAlwaysVisible = false,
  onSelectionContextChange,
}: BankTransactionTableProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [sortColumn, setSortColumn] = useState<SortColumn | null>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const pagerRef = useRef<HTMLDivElement>(null);

  const tabTransactions = useMemo(
    () => transactionsForTab(account, activeTab),
    [account, activeTab],
  );

  const hiddenColumns = useMemo(() => {
    const next = new Set(hiddenColumnsProp);
    // Attachments belongs to the Transactions page chrome; the rows read
    // without their bank account, so that column never comes back.
    if (!showAttachments) next.add("attachments");
    next.add("bankAccount");
    // Invoice columns belong to the matching step only.
    if (!showInvoiceColumns) {
      next.add("invoiceNumber");
      next.add("customer");
      next.add("total");
    }
    return next as ReadonlySet<BankTransactionColumnId>;
  }, [hiddenColumnsProp, showAttachments, showInvoiceColumns]);

  const hasActiveFilters = Boolean(searchQuery.trim())
    || countActiveBankTransactionFilters(filters) > 0;

  const transactions = useMemo(() => {
    const rows = tabTransactions.filter((transaction) => {
      if (!transactionMatchesSearch(transaction, searchQuery)) return false;
      return transactionMatchesBankFilters(transaction, filters);
  });

    if (!sortColumn) {
      return rows;
    }
    return [...rows].sort((left, right) => {
      const result = compareTransactions(left, right, sortColumn, sortDirection);
      // Stable tie-break so equal values don’t jump around between clicks.
      return result !== 0 ? result : left.id.localeCompare(right.id);
    });
  }, [
    tabTransactions,
    searchQuery,
    filters,
    sortColumn,
    sortDirection,
  ]);

  const lastPage = Math.max(1, Math.ceil(transactions.length / pageSize));
  const currentPage = Math.min(page, lastPage);

  const visibleTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return transactions.slice(start, start + pageSize);
  }, [currentPage, pageSize, transactions]);

  useEffect(() => {
    onSelectionContextChange?.({
      allTransactionIds: transactions.map((transaction) => transaction.id),
      visibleTransactionIds: visibleTransactions.map((transaction) => transaction.id),
    });
  }, [onSelectionContextChange, transactions, visibleTransactions]);

  usePagerTablerIcons(pagerRef, currentPage, lastPage);

  if (!isVisible) return null;

  const usesWorkflowColumns = activeTab === "pending" || activeTab === "posted";
  const controlledSelectionEnabled = selectedTransactionIds != null
    && onTransactionSelectionChange != null;
  const postedSelectionEnabled = activeTab === "posted" && controlledSelectionEnabled;
  const rowSelectionEnabled = selectionAlwaysVisible
    || selectionModeActive
    || postedSelectionEnabled;
  const activeSelectedIds = controlledSelectionEnabled
    ? selectedTransactionIds ?? selectedIds
    : selectedIds;
  const allVisibleSelected = visibleTransactions.length > 0
    && visibleTransactions.every((transaction) => activeSelectedIds.has(transaction.id));

  const toggleAllVisible = (checked: boolean) => {
    if (controlledSelectionEnabled) {
      onVisibleTransactionSelectionChange?.(visibleTransactions, checked);
      return;
    }
    setSelectedIds((current) => {
      const next = new Set(current);
      visibleTransactions.forEach((transaction) => {
        if (checked) next.add(transaction.id);
        else next.delete(transaction.id);
      });
      return next;
    });
  };

  const handleSort = (column: SortColumn) => {
    setPage(1);
    if (sortColumn === column) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortColumn(column);
    setSortDirection("asc");
  };

  const emptyTitle = hasActiveFilters
    ? "No matching transactions"
    : `No ${activeTab} transactions`;
  const emptyCopy = hasActiveFilters
    ? "Try a different search or clear your filters."
    : "Check back again soon.";

  return (
    <div className="bank-transactions">
      {transactions.length ? (
        <>
          <div className="bank-transactions__selection-labels">
            <span id={`bank-select-all-${account.id}-label`}>Select all visible transactions</span>
          </div>
          <div className={`list-page-table ${showAttachments
            ? "bank-transactions__table--with-attachments "
            : ""}${showInvoiceColumns ? "bank-transactions__table--invoices " : ""}${usesWorkflowColumns
            ? `bank-transactions__table bank-transactions__table--workflow${activeTab === "posted"
              ? ` bank-transactions__table--posted${postedSelectionEnabled
                ? " bank-transactions__table--posted-selectable"
                : ""}`
              : ""}${rowSelectionEnabled ? " bank-transactions__table--selectable" : ""}${selectionModeActive
                ? " bank-transactions__table--bulk-mode"
                : ""}`
            : `bank-transactions__table bank-transactions__table--excluded${rowSelectionEnabled
              ? " bank-transactions__table--selectable"
              : ""}`}`}
          >
            <FlatTable
              caption={`${activeTab} transactions`}
              {...APP_SHELL_FLAT_TABLE_PROPS}
            >
              <FlatTableHead>
                <FlatTableRow>
                  {rowSelectionEnabled ? (
                    <FlatTableCheckbox
                      as="th"
                      checked={allVisibleSelected}
                      onChange={(event) => toggleAllVisible(event.target.checked)}
                      ariaLabelledBy={`bank-select-all-${account.id}-label`}
                      id={`bank-select-all-${account.id}`}
                    />
                  ) : (
                    <FlatTableHeader
                      data-role="bank-transaction-selection-column"
                      aria-hidden="true"
                    />
                  )}
                  <SortableHeader
                    label="Date"
                    column="date"
                    activeColumn={sortColumn}
                    direction={sortDirection}
                    sortKind="numbers"
                    hidden={hiddenColumns.has("date")}
                    onSort={handleSort}
                  />
                  {hiddenColumns.has("merchant") ? null : (
                    <SortableHeader
                      label="Description"
                      column="merchant"
                      activeColumn={sortColumn}
                      direction={sortDirection}
                      onSort={handleSort}
                    />
                  )}
                  {hiddenColumns.has("invoiceNumber") ? null : (
                    <FlatTableHeader align="left" data-column="invoiceNumber">
                      Invoice number
                    </FlatTableHeader>
                  )}
                  {hiddenColumns.has("customer") ? null : (
                    <FlatTableHeader align="left" data-column="customer">
                      Customer
                    </FlatTableHeader>
                  )}
                  {hiddenColumns.has("total") ? null : (
                    <FlatTableHeader align="right" data-column="total">
                      Total
                    </FlatTableHeader>
                  )}
                  {hiddenColumns.has("bankAccount") ? null : (
                    <FlatTableHeader align="left" data-column="bankAccount">
                      Bank account
                    </FlatTableHeader>
                  )}
                  <SortableHeader
                    label="Amount"
                    column="amount"
                    activeColumn={sortColumn}
                    direction={sortDirection}
                    align="right"
                    sortKind="numbers"
                    hidden={hiddenColumns.has("amount")}
                    onSort={handleSort}
                  />
                  {hiddenColumns.has("attachments") ? null : (
                    <FlatTableHeader align="left" data-column="attachments">
                      Attachments
                    </FlatTableHeader>
                  )}
                  {usesWorkflowColumns ? (
                    <>
                      <FlatTableHeader
                        align="left"
                        data-column="matchOrCreate"
                        data-role={hiddenColumns.has("matchOrCreate")
                          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
                          : undefined}
                      >
                        Create or Match
                      </FlatTableHeader>
                      <SortableHeader
                        label="Contact"
                        column="contact"
                        activeColumn={sortColumn}
                        direction={sortDirection}
                        hidden={hiddenColumns.has("contact")}
                        onSort={handleSort}
                      />
                      <SortableHeader
                        label={ledgerAccounts ? "Ledger account" : "Category"}
                        column="category"
                        activeColumn={sortColumn}
                        direction={sortDirection}
                        hidden={hiddenColumns.has("category")}
                        onSort={handleSort}
                      />
                      <FlatTableHeader
                        align="left"
                        data-column="vatRate"
                        data-role={hiddenColumns.has("vatRate")
                          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
                          : undefined}
                      >
                        VAT rate
                      </FlatTableHeader>
                      {activeTab === "posted" ? (
                        <FlatTableHeader
                          align="left"
                          data-column="postedBy"
                          data-role={hiddenColumns.has("postedBy")
                            ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
                            : undefined}
                        >
                          Posted by
                        </FlatTableHeader>
                      ) : null}
                      {!selectionModeActive ? (
                        <FlatTableHeader
                          align="right"
                          data-role="bank-transaction-action-column-header"
                        >
                          Action
                        </FlatTableHeader>
                      ) : (
                        <FlatTableHeader
                          data-role="bank-transaction-action-column-placeholder"
                          aria-hidden="true"
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <SortableHeader
                        label={ledgerAccounts ? "Ledger account" : "Category"}
                        column="category"
                        activeColumn={sortColumn}
                        direction={sortDirection}
                        hidden={hiddenColumns.has("category")}
                        onSort={handleSort}
                      />
                      {!selectionModeActive ? (
                        <FlatTableHeader
                          align="right"
                          data-role="bank-transaction-action-column-header"
                        >
                          Action
                        </FlatTableHeader>
                      ) : (
                        <FlatTableHeader
                          data-role="bank-transaction-action-column-placeholder"
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}
                </FlatTableRow>
              </FlatTableHead>
              <FlatTableBody>
                {visibleTransactions.map((transaction) => (
                  activeTab === "pending" && selectionModeActive ? (
                    <BankTransactionBulkRow
                      key={transaction.id}
                      transaction={transaction}
                      selected={activeSelectedIds.has(transaction.id)}
                      hiddenColumns={hiddenColumns}
                      onSelectedChange={(selected) => (
                        onTransactionSelectionChange?.(transaction, selected)
                      )}
                    />
                  ) : activeTab === "pending" ? (
                  <BankTransactionEditorRow
                    blankCategory={blankCategory}
                    completionLabel={completionLabel}
                    simplifiedCategory={simplifiedCategory}
                    rowActions={rowActions}
                    matchAction={matchAction}
                    matchRequiresAmount={matchRequiresAmount}
                    ledgerAccounts={ledgerAccounts}
                    key={transaction.id}
                    transaction={transaction}
                    selected={activeSelectedIds.has(transaction.id)}
                    onSelectedChange={(selected) => {
                      if (selectedTransactionIds && onTransactionSelectionChange) {
                        onTransactionSelectionChange(transaction, selected);
                        return;
                      }
                      setSelectedIds((current) => {
                        const next = new Set(current);
                        if (selected) next.add(transaction.id);
                        else next.delete(transaction.id);
                        return next;
                      });
                    }}
                    onExcluded={() => onTransactionExcluded?.(transaction.id)}
                    onPosted={(updates) => onTransactionPosted(transaction.id, updates)}
                    showAction={showRowActions && !selectionModeActive}
                    showSelection={rowSelectionEnabled}
                    hiddenColumns={hiddenColumns}
                  />
                  ) : activeTab === "posted" ? (
                  <BankTransactionPostedRow
                    key={transaction.id}
                    transaction={transaction}
                    onUndo={() => onTransactionUndone(transaction.id)}
                    selected={selectedTransactionIds?.has(transaction.id)}
                    showAction={showRowActions && !selectionModeActive}
                    showSelection={rowSelectionEnabled}
                    onSelectedChange={postedSelectionEnabled
                      ? (selected) => onTransactionSelectionChange(transaction, selected)
                      : undefined}
                    hiddenColumns={hiddenColumns}
                  />
                  ) : (
                  <FlatTableRow
                    key={transaction.id}
                    selected={rowSelectionEnabled
                      ? activeSelectedIds.has(transaction.id)
                      : undefined}
                  >
                    {rowSelectionEnabled ? (
                      <FlatTableCheckbox
                        checked={activeSelectedIds.has(transaction.id)}
                        onChange={(event) => onTransactionSelectionChange?.(
                          transaction,
                          event.target.checked,
                        )}
                        ariaLabelledBy={`bank-transaction-${transaction.id}-label`}
                        id={`bank-transaction-${transaction.id}-checkbox`}
                      />
                    ) : (
                      <FlatTableCell
                        data-role="bank-transaction-selection-column"
                        aria-hidden="true"
                      />
                    )}
                    <FlatTableCell id={`bank-transaction-${transaction.id}-label`}>
                      <MerchantIdentity transaction={transaction} />
                    </FlatTableCell>
                    <FlatTableCell
                      align="right"
                      data-role={hiddenColumns.has("amount")
                        ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
                        : undefined}
                    >
                      <span className="bank-transaction-row__amount">
                        {formatBankAmount(transaction.amount, { signed: true })}
                      </span>
                    </FlatTableCell>
                    <FlatTableCell
                      data-role={hiddenColumns.has("date")
                        ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
                        : undefined}
                    >
                      <span className="bank-transaction-row__date">{transaction.date}</span>
                    </FlatTableCell>
                    <FlatTableCell
                      data-role={hiddenColumns.has("category")
                        ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
                        : undefined}
                    >
                      {ledgerAccounts
                        ? getLedgerAccountLabel(getBankTransactionDisplayCategory(transaction))
                        : getBankTransactionDisplayCategory(transaction)}
                    </FlatTableCell>
                    {!selectionModeActive ? (
                      <FlatTableCell
                        align="right"
                        data-role="bank-transaction-action-column"
                      >
                        <ButtonNext
                          className="bank-transaction-row__undo-button"
                          size="small"
                          type="button"
                          variant="default"
                          variantType="subtle"
                          onClick={() => onTransactionUndone(transaction.id)}
                        >
                          Undo
                        </ButtonNext>
                      </FlatTableCell>
                    ) : (
                      <FlatTableCell
                        data-role="bank-transaction-action-column-placeholder"
                        aria-hidden="true"
                      />
                    )}
                  </FlatTableRow>
                  )
                ))}
              </FlatTableBody>
            </FlatTable>
          </div>

          {transactions.length > PAGE_SIZE ? (
            <div ref={pagerRef} className="bank-transactions__pager">
              <Pager
                currentPage={currentPage}
                totalRecords={transactions.length}
                pageSize={pageSize}
                pageSizeSelectionOptions={PAGE_SIZE_OPTIONS}
                onPagination={(nextPage, nextPageSize) => {
                  setPage(nextPage);
                  setPageSize(nextPageSize);
                }}
                showPageSizeSelection
                showTotalRecords
                size="small"
              />
            </div>
          ) : null}
        </>
      ) : (
        <div className="bank-transactions__empty">
          <h2>{emptyTitle}</h2>
          <p>{emptyCopy}</p>
        </div>
      )}
    </div>
  );
}
