import { useMemo, useRef } from "react";
import Pager from "carbon-react/lib/components/pager";
import Typography from "carbon-react/lib/components/typography";
import {
  ENTITY_LIST_PAGE_SIZE_OPTIONS,
  type EntityListColumn,
  type EntityListPageConfig,
} from "../../data/entityListPagesData";
import usePagerTablerIcons from "../../hooks/usePagerTablerIcons";
import { compareEntityListRows, type EntityListSortDirection } from "../../utils/entityListSort";
import EntityListTable, { type EntityListTableVariant } from "./EntityListTable";

type EntityListPanelProps = {
  activeTabId: string;
  config: EntityListPageConfig;
  columns?: readonly EntityListColumn[];
  page: number;
  pageSize: number;
  searchQuery: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onRowClick?: (row: EntityListPageConfig["rows"][number]) => void;
  tableVariant?: EntityListTableVariant;
  sortColumn?: string;
  sortDirection?: EntityListSortDirection;
  onSort?: (columnId: string) => void;
};

function matchesSearch(row: EntityListPageConfig["rows"][number], query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  const values = [...Object.values(row.cells), ...Object.values(row.secondaryCells ?? {})];
  return values.some((value) => value.toLowerCase().includes(normalizedQuery));
}

export default function EntityListPanel({
  activeTabId,
  config,
  columns,
  page,
  pageSize,
  searchQuery,
  onPageChange,
  onPageSizeChange,
  onRowClick,
  tableVariant,
  sortColumn,
  sortDirection,
  onSort,
}: EntityListPanelProps) {
  const filteredRows = useMemo(() => {
    const matching = config.rows.filter(
      (row) =>
        (activeTabId === "all" || row.tabIds.includes(activeTabId)) &&
        matchesSearch(row, searchQuery),
    );
    if (!sortColumn || !sortDirection) return matching;
    return [...matching].sort((left, right) =>
      compareEntityListRows(left, right, sortColumn, sortDirection),
    );
  }, [activeTabId, config.rows, searchQuery, sortColumn, sortDirection]);

  const lastPage = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const visiblePage = Math.min(page, lastPage);
  const pageStart = (visiblePage - 1) * pageSize;
  const visibleRows = filteredRows.slice(pageStart, pageStart + pageSize);
  const pagerRef = useRef<HTMLDivElement>(null);
  usePagerTablerIcons(pagerRef, visiblePage, lastPage);

  if (filteredRows.length === 0) {
    const hasSearch = searchQuery.trim().length > 0;
    return (
      <div className="list-page__empty">
        <Typography variant="h3" as="h2" mb={1}>
          {hasSearch ? `No matching ${config.title.toLowerCase()}` : config.emptyTitle}
        </Typography>
        <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
          {hasSearch ? "Try a different search term." : config.emptyBody}
        </Typography>
      </div>
    );
  }

  const tabLabel =
    config.tabs.find((tab) => tab.id === activeTabId)?.label ?? config.title;

  return (
    <div className="entity-list-page__table-block">
      <EntityListTable
        caption={`${tabLabel} ${config.title.toLowerCase()} list`}
        columns={columns ?? config.columns}
        rows={visibleRows}
        onRowClick={onRowClick}
        variant={tableVariant}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        onSort={onSort}
      />

      {filteredRows.length > pageSize ? (
        <div ref={pagerRef} className="list-page__pager">
          <Pager
            currentPage={visiblePage}
            totalRecords={filteredRows.length}
            pageSize={pageSize}
            pageSizeSelectionOptions={ENTITY_LIST_PAGE_SIZE_OPTIONS}
            onPagination={(nextPage, nextPageSize) => {
              onPageChange(nextPage);
              onPageSizeChange(nextPageSize);
            }}
            showPageSizeSelection
            showTotalRecords
            size="small"
          />
        </div>
      ) : null}
    </div>
  );
}
