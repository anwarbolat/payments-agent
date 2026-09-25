import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Pill from "carbon-react/lib/components/pill";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import { IconChevronRight, IconPaperclip } from "@tabler/icons-react";
import type {
  PeriodReviewSortColumn,
  PeriodReviewSortDirection,
  PeriodReviewState,
  PeriodReviewTransaction,
} from "../../data/periodReviewTransactions";
import {
  formatPeriodReviewAmount,
  formatPeriodReviewDate,
} from "../../data/periodReviewTransactions";
import { APP_SHELL_FLAT_TABLE_PROPS } from "../list-page/appShellFlatTableProps";
import ShellIcon from "../product-shell/ShellIcon";
import SortableFlatTableHeader from "../list-page/SortableFlatTableHeader";
import PeriodReviewRowActions from "./PeriodReviewRowActions";
import PeriodReviewTableSkeletonRows from "./PeriodReviewTableSkeletonRows";

type PeriodReviewTableProps = {
  transactions: readonly PeriodReviewTransaction[];
  loading?: boolean;
  selectedIds: ReadonlySet<string>;
  readOnlyIds: ReadonlySet<string>;
  sortColumn: PeriodReviewSortColumn;
  sortDirection: PeriodReviewSortDirection;
  onSelect: (transactionId: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onOpenDetails: (transaction: PeriodReviewTransaction) => void;
  onSort: (column: PeriodReviewSortColumn) => void;
  onReviewStateChange: (transactionId: string, reviewState: PeriodReviewState) => void;
  onFlagToggle: (transactionId: string) => void;
  onMakeDisallowable: (transactionId: string) => void;
};

export default function PeriodReviewTable({
  transactions,
  loading = false,
  selectedIds,
  readOnlyIds,
  sortColumn,
  sortDirection,
  onSelect,
  onSelectAll,
  onOpenDetails,
  onSort,
  onReviewStateChange,
  onFlagToggle,
  onMakeDisallowable,
}: PeriodReviewTableProps) {
  const allSelected = transactions.length > 0
    && transactions.every((transaction) => selectedIds.has(transaction.id));

  return (
    <div
      id="period-review-table-panel"
      className="list-page-table period-review-table__scroll-region"
      tabIndex={0}
      aria-label="Scrollable period review transactions"
      aria-busy={loading}
    >
      <span className="period-review-table__visually-hidden" role="status" aria-live="polite">
        {loading ? "Loading transactions" : "Transactions loaded"}
      </span>
      <div className="period-review-table__minimum-width">
        <FlatTable caption="HSBC period review transactions" {...APP_SHELL_FLAT_TABLE_PROPS}>
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableHeader data-role="period-review-select-column" width={52}>
                <Checkbox
                  id="period-review-select-all"
                  name="period-review-select-all"
                  aria-label="Select all transactions on this page"
                  checked={allSelected}
                  onChange={(event) => onSelectAll(event.target.checked)}
                />
              </FlatTableHeader>
              <SortableFlatTableHeader label="Date" column="date" activeColumn={sortColumn} direction={sortDirection} width={126} onSort={onSort} />
              <SortableFlatTableHeader label="Description" column="description" activeColumn={sortColumn} direction={sortDirection} dataRole="period-review-description-column" width={280} onSort={onSort} />
              <SortableFlatTableHeader label="Amount" column="amount" activeColumn={sortColumn} direction={sortDirection} align="right" width={120} onSort={onSort} />
              <FlatTableHeader width={126}>Attachments</FlatTableHeader>
              <SortableFlatTableHeader label="Category" column="category" activeColumn={sortColumn} direction={sortDirection} width={190} onSort={onSort} />
              <SortableFlatTableHeader label="Type" column="type" activeColumn={sortColumn} direction={sortDirection} width={150} onSort={onSort} />
              <SortableFlatTableHeader label="Source" column="source" activeColumn={sortColumn} direction={sortDirection} width={150} onSort={onSort} />
              <SortableFlatTableHeader label="Transaction" column="transaction" activeColumn={sortColumn} direction={sortDirection} width={126} onSort={onSort} />
              <SortableFlatTableHeader label="Status" column="status" activeColumn={sortColumn} direction={sortDirection} width={190} onSort={onSort} />
              <SortableFlatTableHeader label="Adjustments" column="adjustments" activeColumn={sortColumn} direction={sortDirection} width={140} onSort={onSort} />
              <FlatTableHeader align="right" width={132}>More details</FlatTableHeader>
              <FlatTableHeader align="center" data-role="period-review-action-column-header" width={48}>
                <span className="period-review-table__visually-hidden">Actions</span>
              </FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {loading ? <PeriodReviewTableSkeletonRows /> : transactions.map((transaction) => {
              const readOnly = readOnlyIds.has(transaction.id);

              return (
              <FlatTableRow
                key={transaction.id}
                selected={selectedIds.has(transaction.id)}
                data-read-only={readOnly || undefined}
                data-role={transaction.splitItems ? "period-review-split-parent" : undefined}
                expandable={Boolean(transaction.splitItems)}
                expandableArea="firstColumn"
                subRows={transaction.splitItems?.map((splitItem) => (
                  <FlatTableRow
                    key={splitItem.id}
                    data-role="period-review-split-item"
                  >
                    <FlatTableCell />
                    <FlatTableCell />
                    <FlatTableCell data-role="period-review-description-column" title={splitItem.description}>
                      <span className="period-review-table__split-description">
                        {splitItem.description}
                      </span>
                    </FlatTableCell>
                    <FlatTableCell align="right" data-role="period-review-amount-column">
                      <span className="period-review-amount period-review-amount--out">
                        {formatPeriodReviewAmount(splitItem.amount)}
                      </span>
                    </FlatTableCell>
                    <FlatTableCell />
                    <FlatTableCell>{splitItem.category}</FlatTableCell>
                    <FlatTableCell />
                    <FlatTableCell />
                    <FlatTableCell />
                    <FlatTableCell />
                    <FlatTableCell />
                    <FlatTableCell />
                    <FlatTableCell data-role="period-review-action-column" />
                  </FlatTableRow>
                ))}
              >
                <FlatTableCheckbox
                  id={`period-review-select-${transaction.id}`}
                  data-role="period-review-select-column"
                  ariaLabelledBy={`period-review-description-${transaction.id}`}
                  checked={selectedIds.has(transaction.id)}
                  disabled={readOnly}
                  onChange={(event) => onSelect(transaction.id, event.target.checked)}
                />
                <FlatTableCell>
                  {transaction.splitItems ? (
                    <ShellIcon
                      icon={IconChevronRight}
                      size={16}
                      className="period-review-table__expand-chevron"
                      aria-hidden
                    />
                  ) : null}
                  {formatPeriodReviewDate(transaction.dateValue)}
                </FlatTableCell>
                <FlatTableCell
                  id={`period-review-description-${transaction.id}`}
                  data-role="period-review-description-column"
                  title={transaction.description}
                >
                  <span className="period-review-table__description">{transaction.description}</span>
                </FlatTableCell>
                <FlatTableCell align="right" data-role="period-review-amount-column">
                  <span className={`period-review-amount${transaction.amount < 0 ? " period-review-amount--out" : ""}`}>
                    {formatPeriodReviewAmount(transaction.amount)}
                  </span>
                </FlatTableCell>
                <FlatTableCell>
                  {transaction.receipt ? (
                    <button
                      type="button"
                      className="period-review-table__attachment"
                      aria-label={`View receipt for ${transaction.description}`}
                      disabled={readOnly}
                      onClick={() => onOpenDetails(transaction)}
                    >
                      <ShellIcon icon={IconPaperclip} size={16} />
                    </button>
                  ) : null}
                </FlatTableCell>
                <FlatTableCell>{transaction.category}</FlatTableCell>
                <FlatTableCell>{transaction.transactionType}</FlatTableCell>
                <FlatTableCell>{transaction.sourceBank}</FlatTableCell>
                <FlatTableCell>
                  {transaction.transaction}
                </FlatTableCell>
                <FlatTableCell>
                  <div className="period-review-workflow-status">
                    {readOnly ? (
                      <span className="period-review-workflow-status__updating" role="status">
                        <LoaderSpinner
                          size="extra-small"
                          spinnerLabel="Updating transaction"
                          showSpinnerLabel={false}
                        />
                        Updating…
                      </span>
                    ) : (
                      <>
                        {transaction.reviewState === "reviewed" ? (
                          <Pill
                            data-role="period-review-status-pill"
                            pillRole="status"
                            size="S"
                            colorVariant="positive"
                          >
                            Reviewed
                          </Pill>
                        ) : null}
                        {transaction.flagged ? (
                          <span className="period-review-workflow-status__flagged-pill">
                            <Pill
                              data-role="period-review-status-pill"
                              pillRole="status"
                              size="S"
                              colorVariant="neutral"
                            >
                              Flagged
                            </Pill>
                          </span>
                        ) : null}
                        {transaction.reviewState === "requires-review" && !transaction.flagged ? "—" : null}
                      </>
                    )}
                  </div>
                </FlatTableCell>
                <FlatTableCell>{transaction.adjustments}</FlatTableCell>
                <FlatTableCell align="right">
                  <ButtonNext
                    variantType="secondary"
                    size="small"
                    disabled={readOnly}
                    onClick={() => onOpenDetails(transaction)}
                  >
                    More details
                  </ButtonNext>
                </FlatTableCell>
                <FlatTableCell align="center" data-role="period-review-action-column">
                  <PeriodReviewRowActions
                    transaction={transaction}
                    readOnly={readOnly}
                    onReviewStateChange={onReviewStateChange}
                    onFlagToggle={onFlagToggle}
                    onMakeDisallowable={onMakeDisallowable}
                  />
                </FlatTableCell>
              </FlatTableRow>
              );
            })}
          </FlatTableBody>
        </FlatTable>
      </div>
    </div>
  );
}
