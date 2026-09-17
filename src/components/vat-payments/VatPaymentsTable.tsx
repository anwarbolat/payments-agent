import { useMemo, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import {
  IconChevronDown,
  IconChevronUp,
  IconSelector,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { APP_SHELL_FLAT_TABLE_PROPS } from "../list-page/appShellFlatTableProps";
import "../list-page/list-page.css";
import "./vat-payments-table.css";

export type VatPaymentTableItem = {
  period: string;
  periodEnd: Date;
  submittedDate: Date;
  paidDate: Date;
  amount: string;
};

type VatPaymentsTableProps = {
  payments: readonly VatPaymentTableItem[];
};

type SortColumn = "period" | "submitted" | "paid" | "amount";
type SortDirection = "asc" | "desc";

type SortableHeaderProps = {
  label: string;
  column: SortColumn;
  activeColumn: SortColumn;
  direction: SortDirection;
  align?: "left" | "right";
  onSort: (column: SortColumn) => void;
};

const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function amountValue(amount: string) {
  return Number(amount.replace(/[^\d.-]/g, ""));
}

function comparePayments(
  left: VatPaymentTableItem,
  right: VatPaymentTableItem,
  column: SortColumn,
  direction: SortDirection,
) {
  const directionMultiplier = direction === "asc" ? 1 : -1;

  switch (column) {
    case "period":
      return (left.periodEnd.getTime() - right.periodEnd.getTime()) * directionMultiplier;
    case "submitted":
      return (left.submittedDate.getTime() - right.submittedDate.getTime()) * directionMultiplier;
    case "paid":
      return (left.paidDate.getTime() - right.paidDate.getTime()) * directionMultiplier;
    case "amount":
      return (amountValue(left.amount) - amountValue(right.amount)) * directionMultiplier;
    default:
      return 0;
  }
}

function sortIcon(
  column: SortColumn,
  activeColumn: SortColumn,
  direction: SortDirection,
): TablerIcon {
  if (activeColumn !== column) {
    return IconSelector;
  }

  return direction === "asc" ? IconChevronUp : IconChevronDown;
}

function sortStateLabel(
  column: SortColumn,
  activeColumn: SortColumn,
  direction: SortDirection,
) {
  if (activeColumn !== column) {
    return ", currently unsorted";
  }

  if (column === "amount") {
    return direction === "asc" ? ", lowest to highest" : ", highest to lowest";
  }

  return direction === "asc" ? ", oldest to newest" : ", newest to oldest";
}

function SortableHeader({
  label,
  column,
  activeColumn,
  direction,
  align = "left",
  onSort,
}: SortableHeaderProps) {
  const isActive = activeColumn === column;

  return (
    <FlatTableHeader align={align}>
      <button
        type="button"
        className={
          align === "right"
            ? "vat-payments-table__sort-header vat-payments-table__sort-header--end"
            : "vat-payments-table__sort-header"
        }
        aria-label={`Sort by ${label}${sortStateLabel(column, activeColumn, direction)}`}
        onClick={() => onSort(column)}
      >
        <span className="vat-payments-table__sort-header-label">{label}</span>
        <span
          className={
            isActive
              ? "vat-payments-table__sort-header-icon vat-payments-table__sort-header-icon--active"
              : "vat-payments-table__sort-header-icon"
          }
          aria-hidden="true"
        >
          <ShellIcon icon={sortIcon(column, activeColumn, direction)} size={14} />
        </span>
      </button>
    </FlatTableHeader>
  );
}

export default function VatPaymentsTable({ payments }: VatPaymentsTableProps) {
  const [sortColumn, setSortColumn] = useState<SortColumn>("paid");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const sortedPayments = useMemo(
    () => [...payments].sort((left, right) => {
      const result = comparePayments(left, right, sortColumn, sortDirection);
      return result !== 0 ? result : left.period.localeCompare(right.period);
    }),
    [payments, sortColumn, sortDirection],
  );

  const handleSort = (column: SortColumn) => {
    if (column === sortColumn) {
      setSortDirection((currentDirection) =>
        currentDirection === "asc" ? "desc" : "asc");
      return;
    }

    setSortColumn(column);
    setSortDirection("asc");
  };

  return (
    <div className="vat-payments">
      <div className="list-page-table vat-payments-table vat-payments-table--workflow">
        <FlatTable
          caption="Previous VAT payments to HMRC"
          {...APP_SHELL_FLAT_TABLE_PROPS}
        >
          <FlatTableHead>
            <FlatTableRow>
              <SortableHeader
                label="VAT period"
                column="period"
                activeColumn={sortColumn}
                direction={sortDirection}
                onSort={handleSort}
              />
              <SortableHeader
                label="Submitted"
                column="submitted"
                activeColumn={sortColumn}
                direction={sortDirection}
                onSort={handleSort}
              />
              <SortableHeader
                label="Paid to HMRC"
                column="paid"
                activeColumn={sortColumn}
                direction={sortDirection}
                onSort={handleSort}
              />
              <SortableHeader
                label="VAT declared"
                column="amount"
                activeColumn={sortColumn}
                direction={sortDirection}
                align="right"
                onSort={handleSort}
              />
              <FlatTableHeader
                align="right"
                data-role="vat-payment-action-column-header"
              >
                Action
              </FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {sortedPayments.map((payment) => (
              <FlatTableRow key={payment.period}>
                <FlatTableCell>
                  <span className="vat-payments-table__period">{payment.period}</span>
                </FlatTableCell>
                <FlatTableCell>
                  <span className="vat-payments-table__date">
                    {longDateFormatter.format(payment.submittedDate)}
                  </span>
                </FlatTableCell>
                <FlatTableCell>
                  <span className="vat-payments-table__date">
                    {longDateFormatter.format(payment.paidDate)}
                  </span>
                </FlatTableCell>
                <FlatTableCell align="right">
                  <span className="vat-payments-table__amount">{payment.amount}</span>
                </FlatTableCell>
                <FlatTableCell
                  align="right"
                  data-role="vat-payment-action-column"
                >
                  <ButtonNext
                    className="vat-payments-table__action"
                    size="small"
                    type="button"
                    variant="default"
                    variantType="subtle"
                  >
                    View VAT
                  </ButtonNext>
                </FlatTableCell>
              </FlatTableRow>
            ))}
          </FlatTableBody>
        </FlatTable>
      </div>
    </div>
  );
}
