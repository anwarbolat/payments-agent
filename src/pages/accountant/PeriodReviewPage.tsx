import { useEffect, useMemo, useRef, useState } from "react";
import Pager from "carbon-react/lib/components/pager";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import PeriodReviewChrome, {
  type PeriodReviewTab,
} from "../../components/period-review/PeriodReviewChrome";
import PeriodReviewEmptyState from "../../components/period-review/PeriodReviewEmptyState";
import PeriodReviewPrototypeControls, {
  type PeriodReviewPrototypeListState,
} from "../../components/period-review/PeriodReviewPrototypeControls";
import PeriodReviewSidebar from "../../components/period-review/PeriodReviewSidebar";
import PeriodReviewTable from "../../components/period-review/PeriodReviewTable";
import {
  PERIOD_REVIEW_PAGE_SIZE,
  PERIOD_REVIEW_TRANSACTIONS,
  comparePeriodReviewTransactions,
  formatPeriodReviewDisallowableAdjustment,
  isTransactionInPeriod,
  withPeriodReviewState,
  type PeriodReviewPeriodId,
  type PeriodReviewTransaction,
  type PeriodReviewSortColumn,
  type PeriodReviewSortDirection,
} from "../../data/periodReviewTransactions";
import BankAccountsPage from "../spend/BankAccountsPage";
import "../../components/list-page/list-page.css";
import "./period-review.css";

const REVIEW_TRANSITION_DELAY_MS = 1_000;
const TRANSACTION_LIST_LOADING_DELAY_MS = 600;

function NorthbridgePeriodReviewPage() {
  const [transactions, setTransactions] = useState<PeriodReviewTransaction[]>(() =>
    PERIOD_REVIEW_TRANSACTIONS.map((transaction) => ({ ...transaction })),
  );
  const [activeTab, setActiveTab] = useState<PeriodReviewTab>("requires-review");
  const [searchQuery, setSearchQuery] = useState("");
  const [receiptsOnly, setReceiptsOnly] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodReviewPeriodId>("2026-q1");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [readOnlyIds, setReadOnlyIds] = useState<Set<string>>(new Set());
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PERIOD_REVIEW_PAGE_SIZE);
  const [sortColumn, setSortColumn] = useState<PeriodReviewSortColumn>("date");
  const [sortDirection, setSortDirection] = useState<PeriodReviewSortDirection>("desc");
  const [sidebarTransaction, setSidebarTransaction] = useState<PeriodReviewTransaction | null>(null);
  const [isTransactionListLoading, setIsTransactionListLoading] = useState(true);
  const [prototypeListState, setPrototypeListState] =
    useState<PeriodReviewPrototypeListState>("transactions");
  const transactionListLoadingTimer = useRef<number | null>(null);

  useEffect(() => {
    transactionListLoadingTimer.current = window.setTimeout(() => {
      setIsTransactionListLoading(false);
      transactionListLoadingTimer.current = null;
    }, TRANSACTION_LIST_LOADING_DELAY_MS);

    return () => {
      if (transactionListLoadingTimer.current !== null) {
        window.clearTimeout(transactionListLoadingTimer.current);
      }
    };
  }, []);

  const refreshTransactionList = (updateList: () => void) => {
    if (transactionListLoadingTimer.current !== null) {
      window.clearTimeout(transactionListLoadingTimer.current);
    }

    setIsTransactionListLoading(true);
    updateList();
    transactionListLoadingTimer.current = window.setTimeout(() => {
      setIsTransactionListLoading(false);
      transactionListLoadingTimer.current = null;
    }, TRANSACTION_LIST_LOADING_DELAY_MS);
  };

  const periodTransactions = useMemo(
    () => transactions.filter((transaction) => isTransactionInPeriod(transaction, selectedPeriod)),
    [selectedPeriod, transactions],
  );

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return periodTransactions.filter((transaction) => {
      if (transaction.reviewState !== activeTab) return false;
      if (receiptsOnly && !transaction.receipt) return false;
      if (!query) return true;
      return [
        transaction.date,
        transaction.description,
        transaction.category,
        transaction.transactionType,
        transaction.transaction,
        transaction.reviewState,
        transaction.flagged ? "flagged" : "",
        transaction.adjustments,
        transaction.sourceBank,
      ]
        .some((value) => value.toLowerCase().includes(query));
    }).sort((left, right) =>
      comparePeriodReviewTransactions(left, right, sortColumn, sortDirection));
  }, [activeTab, periodTransactions, receiptsOnly, searchQuery, sortColumn, sortDirection]);

  const prototypeForcesEmptyList =
    (prototypeListState === "empty-requires-review" && activeTab === "requires-review")
    || (prototypeListState === "empty-reviewed" && activeTab === "reviewed");
  const displayedTransactions = prototypeForcesEmptyList ? [] : filteredTransactions;
  const visibleTransactions = displayedTransactions.slice((page - 1) * pageSize, page * pageSize);
  const hasActiveListFilters = searchQuery.trim().length > 0 || receiptsOnly;
  const requiresReviewCount = prototypeListState === "empty-requires-review"
    ? 0
    : periodTransactions.filter((transaction) => transaction.reviewState === "requires-review").length;
  const reviewedCount = prototypeListState === "empty-reviewed"
    ? 0
    : periodTransactions.filter((transaction) => transaction.reviewState === "reviewed").length;

  const openSidebar = (transaction: PeriodReviewTransaction) => {
    setSidebarTransaction(transaction);
  };

  const handleSort = (column: PeriodReviewSortColumn) => {
    refreshTransactionList(() => {
      setPage(1);
      if (sortColumn === column) {
        setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
        return;
      }
      setSortColumn(column);
      setSortDirection(column === "amount" ? "desc" : "asc");
    });
  };

  const updateReviewState = (
    transactionIds: ReadonlySet<string>,
    reviewState: PeriodReviewTransaction["reviewState"],
  ) => {
    const transitioningIds = new Set(
      [...transactionIds].filter((transactionId) => !readOnlyIds.has(transactionId)),
    );
    if (transitioningIds.size === 0) return;

    setReadOnlyIds((current) => new Set([...current, ...transitioningIds]));

    // PROTOTYPE: keep rows visible and locked briefly to demonstrate the intended
    // review-state transition before a real API replaces this local timer.
    window.setTimeout(() => {
      refreshTransactionList(() => {
        setTransactions((current) => current.map((transaction) =>
          transitioningIds.has(transaction.id)
            ? withPeriodReviewState(transaction, reviewState)
            : transaction,
        ));
        setSelectedIds((current) => {
          const next = new Set(current);
          transitioningIds.forEach((transactionId) => next.delete(transactionId));
          return next;
        });
        setReadOnlyIds((current) => {
          const next = new Set(current);
          transitioningIds.forEach((transactionId) => next.delete(transactionId));
          return next;
        });
        const transactionLabel = transitioningIds.size === 1
          ? "Transaction"
          : `${transitioningIds.size} transactions`;
        setReviewFeedback(
          `${transactionLabel} marked as ${reviewState === "reviewed" ? "reviewed" : "requires review"}`,
        );
        setPage(1);
      });
    }, REVIEW_TRANSITION_DELAY_MS);
  };

  const toggleFlag = (transactionIds: ReadonlySet<string>, forceFlagged?: boolean) => {
    setTransactions((current) => current.map((transaction) =>
      transactionIds.has(transaction.id) && !readOnlyIds.has(transaction.id)
        ? { ...transaction, flagged: forceFlagged ?? !transaction.flagged }
        : transaction,
    ));
  };

  const makeDisallowable = (transactionId: string) => {
    setTransactions((current) => current.map((transaction) =>
      transaction.id === transactionId && !readOnlyIds.has(transaction.id)
        ? {
            ...transaction,
            adjustments: formatPeriodReviewDisallowableAdjustment(transaction.amount),
          }
        : transaction,
    ));
  };

  const showPrototypeListState = (state: PeriodReviewPrototypeListState) => {
    refreshTransactionList(() => {
      setPrototypeListState(state);
      setSearchQuery("");
      setReceiptsOnly(false);
      setSelectedIds(new Set());
      setPage(1);

      if (state === "empty-requires-review") setActiveTab("requires-review");
      if (state === "empty-reviewed") setActiveTab("reviewed");
    });
  };

  return (
    <div className="product-shell-page--full-width period-review-page" aria-label="Period review">
      <PeriodReviewChrome
        activeTab={activeTab}
        searchQuery={searchQuery}
        receiptsOnly={receiptsOnly}
        selectedPeriod={selectedPeriod}
        selectedCount={selectedIds.size}
        requiresReviewCount={requiresReviewCount}
        reviewedCount={reviewedCount}
        reviewFeedback={reviewFeedback}
        onDismissReviewFeedback={() => setReviewFeedback(null)}
        onTabChange={(tab) => refreshTransactionList(() => {
          setPrototypeListState("transactions");
          setActiveTab(tab);
          setSelectedIds(new Set());
          setPage(1);
        })}
        onSearchChange={(query) => refreshTransactionList(() => {
          setSearchQuery(query);
          setPage(1);
        })}
        onReceiptsOnlyChange={(active) => refreshTransactionList(() => {
          setReceiptsOnly(active);
          setPage(1);
        })}
        onPeriodChange={(period) => refreshTransactionList(() => {
          setSelectedPeriod(period);
          setSelectedIds(new Set());
          setSidebarTransaction(null);
          setPage(1);
        })}
        onReviewSelection={() => updateReviewState(
          selectedIds,
          activeTab === "reviewed" ? "requires-review" : "reviewed",
        )}
        onFlagSelection={() => toggleFlag(selectedIds, true)}
      />

      {isTransactionListLoading || visibleTransactions.length ? (
        <>
          <PeriodReviewTable
            transactions={visibleTransactions}
            loading={isTransactionListLoading}
            selectedIds={selectedIds}
            readOnlyIds={readOnlyIds}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSelect={(transactionId, checked) => setSelectedIds((current) => {
              const next = new Set(current);
              if (checked) next.add(transactionId);
              else next.delete(transactionId);
              return next;
            })}
            onSelectAll={(checked) => setSelectedIds((current) => {
              const next = new Set(current);
              visibleTransactions.forEach((transaction) => {
                if (readOnlyIds.has(transaction.id)) return;
                if (checked) next.add(transaction.id);
                else next.delete(transaction.id);
              });
              return next;
            })}
            onOpenDetails={openSidebar}
            onSort={handleSort}
            onReviewStateChange={(transactionId, reviewState) =>
              updateReviewState(new Set([transactionId]), reviewState)}
            onFlagToggle={(transactionId) => toggleFlag(new Set([transactionId]))}
            onMakeDisallowable={makeDisallowable}
          />
          {!isTransactionListLoading && displayedTransactions.length > 0 ? (
            <div className="list-page__pager period-review-page__pager">
              <Pager
                currentPage={page}
                totalRecords={displayedTransactions.length}
                pageSize={pageSize}
                pageSizeSelectionOptions={[
                  { id: "10", name: 10 },
                  { id: "25", name: 25 },
                  { id: "50", name: 50 },
                  { id: "100", name: 100 },
                ]}
                onPagination={(nextPage, nextPageSize) => {
                  refreshTransactionList(() => {
                    setPage(nextPage);
                    setPageSize(nextPageSize);
                  });
                }}
                showPageSizeSelection
                showTotalRecords
                size="small"
              />
            </div>
          ) : null}
        </>
      ) : (
        <PeriodReviewEmptyState
          activeTab={activeTab}
          filtered={!prototypeForcesEmptyList && hasActiveListFilters}
        />
      )}

      <PeriodReviewPrototypeControls
        activeState={prototypeListState}
        onChange={showPrototypeListState}
      />

      <PeriodReviewSidebar
        key={sidebarTransaction?.id ?? "closed"}
        transaction={sidebarTransaction}
        onClose={() => setSidebarTransaction(null)}
      />
    </div>
  );
}

/**
 * Northbridge uses the Figma-led quarterly review. Other accountant clients
 * keep their existing review flow because this route is shared across books.
 */
export default function PeriodReviewPage() {
  const { selectedClientId } = useNavigationPreferences();

  if (selectedClientId !== "northbridge-design") {
    return <BankAccountsPage title="Period review" view="accountant" />;
  }

  return <NorthbridgePeriodReviewPage />;
}
