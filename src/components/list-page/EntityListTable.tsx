import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import type {
  EntityListColumn,
  EntityListRow,
} from "../../data/entityListPagesData";

type EntityListTableProps = {
  caption: string;
  columns: EntityListColumn[];
  rows: EntityListRow[];
};

/** Carbon FlatTable mapping shared by the four entity listing pages. */
export default function EntityListTable({
  caption,
  columns,
  rows,
}: EntityListTableProps) {
  return (
    <div className="list-page-table">
      <FlatTable caption={caption} colorTheme="transparent-base" size="medium">
        <FlatTableHead>
          <FlatTableRow>
            {columns.map((column) => (
              <FlatTableHeader key={column.id} align={column.align}>
                {column.label}
              </FlatTableHeader>
            ))}
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {rows.map((row) => (
            <FlatTableRow key={row.id} data-element="list-page-row">
              {columns.map((column) => (
                <FlatTableCell key={column.id} align={column.align}>
                  {column.align === "right" ? (
                    <span className="list-page-table__amount">
                      {row.cells[column.id]}
                    </span>
                  ) : (
                    row.cells[column.id]
                  )}
                </FlatTableCell>
              ))}
            </FlatTableRow>
          ))}
        </FlatTableBody>
      </FlatTable>
    </div>
  );
}
