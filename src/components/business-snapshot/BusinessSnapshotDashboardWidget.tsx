import { useId } from "react";
import BusinessSnapshotSectionHeader from "./BusinessSnapshotSectionHeader";

export type BusinessSnapshotWidgetColumn<T> = {
  id: string;
  header: string;
  align?: "left" | "right";
  cell: (row: T) => React.ReactNode;
};

type BusinessSnapshotDashboardWidgetProps<T> = {
  title: string;
  columns: BusinessSnapshotWidgetColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  menuActionLabel: string;
  menuActionHref: string;
};

export default function BusinessSnapshotDashboardWidget<T>({
  title,
  columns,
  rows,
  rowKey,
  menuActionLabel,
  menuActionHref,
}: BusinessSnapshotDashboardWidgetProps<T>) {
  const titleId = useId();

  return (
    <section
      className="business-snapshot-panel__section business-snapshot-panel__widget"
      aria-labelledby={titleId}
    >
      <BusinessSnapshotSectionHeader
        id={titleId}
        title={title}
        menuActionLabel={menuActionLabel}
        menuActionHref={menuActionHref}
      />

      <div className="business-snapshot-panel__widget-table-wrap">
        <table className="business-snapshot-panel__widget-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={
                    column.align === "right"
                      ? "business-snapshot-panel__widget-table-header--align-right"
                      : undefined
                  }
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={
                      column.align === "right"
                        ? "business-snapshot-panel__widget-table-cell--align-right"
                        : undefined
                    }
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
