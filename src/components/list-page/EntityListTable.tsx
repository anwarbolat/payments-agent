import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import Link from "carbon-react/lib/components/link";
import type {
  EntityListColumn,
  EntityListRow,
} from "../../data/entityListPagesData";
import SortableFlatTableHeader, {
  type SortDirection,
} from "./SortableFlatTableHeader";

export type EntityListTableVariant = "default" | "minimal";

type EntityListTableProps = {
  caption: string;
  columns: readonly EntityListColumn[];
  rows: EntityListRow[];
  onRowClick?: (row: EntityListRow) => void;
  /** Minimal row density — Clients list only. */
  variant?: EntityListTableVariant;
  sortColumn?: string;
  sortDirection?: SortDirection;
  onSort?: (columnId: string) => void;
};

function CellContent({
  column,
  row,
}: {
  column: EntityListColumn;
  row: EntityListRow;
}) {
  const secondary = row.secondaryCells?.[column.id];
  const primary = row.cells[column.id];
  const linkAriaLabel = row.linkCells?.[column.id];

  if (column.align === "right") {
    return <span className="list-page-table__amount">{primary}</span>;
  }

  if (linkAriaLabel) {
    return (
      <span className="list-page-table__link">
        {/* PROTOTYPE: subtle link affordance only — folder picker not wired yet. */}
        <Link
          href="#"
          underline="never"
          variant="subtle"
          ariaLabel={linkAriaLabel}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          {primary}
        </Link>
      </span>
    );
  }

  if (secondary) {
    return (
      <span className="list-page-table__stacked">
        <span className="list-page-table__primary">{primary}</span>
        <span className="list-page-table__secondary">{secondary}</span>
      </span>
    );
  }

  return primary;
}

/** Carbon FlatTable mapping shared by the entity listing pages. */
export default function EntityListTable({
  caption,
  columns,
  rows,
  onRowClick,
  variant = "default",
  sortColumn,
  sortDirection,
  onSort,
}: EntityListTableProps) {
  const isMinimal = variant === "minimal";

  return (
    <div
      className={
        isMinimal ? "list-page-table list-page-table--minimal" : "list-page-table"
      }
    >
      <FlatTable
        caption={caption}
        colorTheme="transparent-base"
        size={isMinimal ? "small" : "medium"}
        hasOuterVerticalBorders={false}
        bottomBorderRadius="borderRadius000"
      >
        <FlatTableHead>
          <FlatTableRow>
            {columns.map((column) =>
              column.sortType && onSort && sortColumn && sortDirection ? (
                <SortableFlatTableHeader
                  key={column.id}
                  label={column.label}
                  column={column.id}
                  activeColumn={sortColumn}
                  direction={sortDirection}
                  align={column.align}
                  onSort={onSort}
                />
              ) : (
                <FlatTableHeader key={column.id} align={column.align}>
                  {column.label}
                </FlatTableHeader>
              ),
            )}
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {rows.map((row) => {
            const isClickable = Boolean(onRowClick && row.clickable);
            return (
              <FlatTableRow
                key={row.id}
                data-element={isClickable ? "list-page-row-clickable" : "list-page-row"}
                onClick={isClickable ? () => onRowClick?.(row) : undefined}
              >
                {columns.map((column) => (
                  <FlatTableCell key={column.id} align={column.align}>
                    <CellContent column={column} row={row} />
                  </FlatTableCell>
                ))}
              </FlatTableRow>
            );
          })}
        </FlatTableBody>
      </FlatTable>
    </div>
  );
}
