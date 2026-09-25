import SortableFlatTableHeader from "../list-page/SortableFlatTableHeader";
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

export default function InvoiceSortableHeader({
  label,
  column,
  activeColumn,
  direction,
  align = "left",
  dataRole,
  onSort,
}: InvoiceSortableHeaderProps) {
  return (
    <SortableFlatTableHeader
      label={label}
      column={column}
      activeColumn={activeColumn}
      direction={direction}
      align={align}
      dataRole={dataRole}
      onSort={onSort}
    />
  );
}
