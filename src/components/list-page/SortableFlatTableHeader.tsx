import {
  IconChevronDown,
  IconChevronUp,
  IconSelector,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { FlatTableHeader } from "carbon-react/lib/components/flat-table";
import ShellIcon from "../product-shell/ShellIcon";
import "./sortable-flat-table-header.css";

export type SortDirection = "asc" | "desc";

type SortableFlatTableHeaderProps<SortColumn extends string> = {
  label: string;
  column: SortColumn;
  activeColumn: SortColumn;
  direction: SortDirection;
  align?: "left" | "right";
  dataRole?: string;
  width?: number;
  iconSize?: number;
  iconStrokeWidth?: number;
  onSort: (column: SortColumn) => void;
};

function sortIcon<SortColumn extends string>(
  column: SortColumn,
  activeColumn: SortColumn,
  direction: SortDirection,
): TablerIcon {
  if (column !== activeColumn) return IconSelector;
  return direction === "asc" ? IconChevronUp : IconChevronDown;
}

export default function SortableFlatTableHeader<SortColumn extends string>({
  label,
  column,
  activeColumn,
  direction,
  align = "left",
  dataRole,
  width,
  iconSize = 14,
  iconStrokeWidth,
  onSort,
}: SortableFlatTableHeaderProps<SortColumn>) {
  const isActive = activeColumn === column;

  return (
    <FlatTableHeader
      align={align}
      aria-sort={isActive ? (direction === "asc" ? "ascending" : "descending") : "none"}
      data-role={dataRole}
      width={width}
    >
      <button
        type="button"
        className={
          align === "right"
            ? "sortable-flat-table-header sortable-flat-table-header--end"
            : "sortable-flat-table-header"
        }
        aria-label={`Sort by ${label}${isActive ? `, ${direction === "asc" ? "ascending" : "descending"}` : ", currently unsorted"}`}
        onClick={() => onSort(column)}
      >
        <span className="sortable-flat-table-header__label">{label}</span>
        <span
          className={
            isActive
              ? "sortable-flat-table-header__icon sortable-flat-table-header__icon--active"
              : "sortable-flat-table-header__icon"
          }
          aria-hidden="true"
        >
          <ShellIcon
            icon={sortIcon(column, activeColumn, direction)}
            size={iconSize}
            strokeWidth={iconStrokeWidth}
          />
        </span>
      </button>
    </FlatTableHeader>
  );
}
