import { IconChevronDown, IconChevronUp, IconSelector, type Icon as TablerIcon } from "@tabler/icons-react";
import { FlatTableHeader } from "carbon-react/lib/components/flat-table";
import ShellIcon from "../product-shell/ShellIcon";
import type { InvoiceSortColumn, InvoiceSortDirection } from "../../utils/invoiceListFilters";

type InvoiceSortableHeaderProps = {
  label: string;
  column: InvoiceSortColumn;
  activeColumn: InvoiceSortColumn;
  direction: InvoiceSortDirection;
  align?: "left" | "right";
  dataRole?: string;
  onSort: (column: InvoiceSortColumn) => void;
};

function sortIcon(
  column: InvoiceSortColumn,
  activeColumn: InvoiceSortColumn,
  direction: InvoiceSortDirection,
): TablerIcon {
  if (column !== activeColumn) return IconSelector;
  return direction === "asc" ? IconChevronUp : IconChevronDown;
}

export default function InvoiceSortableHeader({
  label,
  column,
  activeColumn,
  direction,
  align = "left",
  dataRole,
  onSort,
}: InvoiceSortableHeaderProps) {
  const isActive = activeColumn === column;

  return (
    <FlatTableHeader align={align} data-role={dataRole}>
      <button
        type="button"
        className={
          align === "right"
            ? "invoice-table__sort-header invoice-table__sort-header--end"
            : "invoice-table__sort-header"
        }
        aria-label={`Sort by ${label}${isActive ? `, ${direction === "asc" ? "ascending" : "descending"}` : ", currently unsorted"}`}
        onClick={() => onSort(column)}
      >
        <span className="invoice-table__sort-header-label">{label}</span>
        <span
          className={
            isActive
              ? "invoice-table__sort-icon invoice-table__sort-icon--active"
              : "invoice-table__sort-icon"
          }
          aria-hidden="true"
        >
          <ShellIcon icon={sortIcon(column, activeColumn, direction)} size={14} />
        </span>
      </button>
    </FlatTableHeader>
  );
}
