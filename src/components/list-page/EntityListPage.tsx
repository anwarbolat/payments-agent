import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { IconDotsVertical } from "@tabler/icons-react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../product-shell/ShellIcon";
import {
  ENTITY_LIST_PAGE_SIZE,
  getEntityListLockedColumnIds,
  getToggleableEntityListColumns,
  getVisibleEntityListColumns,
  type EntityListPageConfig,
  type EntityListRow,
} from "../../data/entityListPagesData";
import EntityListPanel from "./EntityListPanel";
import type { EntityListTableVariant } from "./EntityListTable";
import ListPageColumnSettings from "./ListPageColumnSettings";
import ListPageStatusControl from "./ListPageStatusControl";
import ListPageFilterSidebar from "./ListPageFilterSidebar";
import ListPageToolbar from "./ListPageToolbar";
import {
  initialSortDirection,
  type EntityListSortDirection,
} from "../../utils/entityListSort";
import "./list-page.css";
import "./entity-list-page.css";

export type EntityListStatusControlContext = {
  activeTabId: string;
  onTabChange: (tabId: string) => void;
  statusOptions: { id: string; label: string; panelId: string }[];
};

type EntityListPageProps = {
  config: EntityListPageConfig;
  onRowClick?: (row: EntityListRow) => void;
  /** Optional `minimal` table modifier (same row height as default; tighter stacked cell padding). */
  tableVariant?: EntityListTableVariant;
  /** Primary header action (e.g. New customer). */
  onPrimaryAction?: () => void;
  /**
   * Optional replacement for the default segmented tab control.
   * When provided, it renders above the toolbar row (full width).
   */
  renderStatusControl?: (context: EntityListStatusControlContext) => ReactNode;
  /** Toolbar export — defaults to a no-op when config defines export labels. */
  onExportClick?: () => void;
  /** When true, Filter opens a right-hand sidebar (empty prototype), like banking. */
  useFilterSidebar?: boolean;
  /** Toolbar search + filter control size (Customers uses medium). */
  toolbarControlSize?: "small" | "medium";
};

/**
 * Reusable Invoices-style listing frame.
 * Page wrappers provide content like a configured component instance in Figma.
 */
export default function EntityListPage({
  config,
  onRowClick,
  tableVariant,
  onPrimaryAction,
  renderStatusControl,
  onExportClick,
  useFilterSidebar = false,
  toolbarControlSize = "small",
}: EntityListPageProps) {
  const exportToolbarProps =
    config.exportTooltipLabel && config.exportAriaLabel
      ? {
          exportTooltipLabel: config.exportTooltipLabel,
          exportAriaLabel: config.exportAriaLabel,
          onExportClick: onExportClick ?? (() => undefined),
        }
      : {};
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const searchFromUrl = searchParams.get("q") ?? "";
  const activeTabId = config.tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab!
    : config.defaultTabId;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(ENTITY_LIST_PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [hiddenColumnIds, setHiddenColumnIds] = useState<ReadonlySet<string>>(
    () => new Set(config.defaultHiddenColumnIds ?? []),
  );
  const [filterSidebarOpen, setFilterSidebarOpen] = useState(false);
  const sortableColumn = config.columns.find((column) => column.sortType);
  const [sortColumn, setSortColumn] = useState<string | null>(
    sortableColumn ? (config.defaultSortColumnId ?? sortableColumn.id) : null,
  );
  const [sortDirection, setSortDirection] = useState<EntityListSortDirection>(() => {
    if (config.defaultSortDirection) return config.defaultSortDirection;
    const starting = config.columns.find(
      (column) => column.id === (config.defaultSortColumnId ?? sortableColumn?.id),
    );
    return starting?.sortType ? initialSortDirection(starting.sortType) : "asc";
  });

  const handleSort = (columnId: string) => {
    const column = config.columns.find((item) => item.id === columnId);
    if (!column?.sortType) return;
    setPage(1);
    if (sortColumn === columnId) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortColumn(columnId);
    setSortDirection(initialSortDirection(column.sortType));
  };

  const lockedColumnIds = useMemo(() => getEntityListLockedColumnIds(config), [config]);
  const toggleableColumns = useMemo(
    () => getToggleableEntityListColumns(config.columns, lockedColumnIds),
    [config.columns, lockedColumnIds],
  );
  const visibleColumns = useMemo(
    () => getVisibleEntityListColumns(config.columns, hiddenColumnIds, lockedColumnIds),
    [config.columns, hiddenColumnIds, lockedColumnIds],
  );
  const lockedColumnLabels = useMemo(
    () =>
      config.columns
        .filter((column) => lockedColumnIds.includes(column.id))
        .map((column) => column.label),
    [config.columns, lockedColumnIds],
  );

  useEffect(() => {
    setSearchQuery(searchFromUrl);
    if (searchFromUrl) setPage(1);
  }, [searchFromUrl]);

  const statusOptions = useMemo(
    () =>
      config.tabs.map((tab) => ({
        ...tab,
        label: `${tab.label} (${config.rows.filter((row) => row.tabIds.includes(tab.id)).length})`,
      })),
    [config.rows, config.tabs],
  );

  const activePanelId =
    config.tabs.find((tab) => tab.id === activeTabId)?.panelId ??
    config.tabs[0].panelId;

  const filterToolbarProps = useFilterSidebar
    ? {
        filterPressed: filterSidebarOpen,
        onFilterClick: () => setFilterSidebarOpen(true),
      }
    : {};

  const handleTabChange = (tabId: string) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    if (tabId === "all") {
      nextSearchParams.delete("tab");
    } else {
      nextSearchParams.set("tab", tabId);
    }
    setSearchParams(nextSearchParams, { replace: true });
    setPage(1);
    setSearchQuery("");
  };

  return (
    <div
      className="product-shell-page--full-width entity-list-page"
      aria-label={config.ariaLabel}
    >
      <header className="entity-list-page__header">
        <div className="entity-list-page__heading">
          <h1 className="entity-list-page__title">{config.title}</h1>
          {config.subtitle ? (
            <p className="product-shell-page__subtitle">{config.subtitle}</p>
          ) : null}
        </div>

        <div className="entity-list-page__actions">
          <span className="entity-list-page__menu-host">
            <ActionPopover
              aria-label={config.menuAriaLabel}
              renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
                const {
                  "aria-expanded": ariaExpanded,
                  "aria-haspopup": ariaHasPopup,
                  ...restAria
                } = ariaAttributes;

                return (
                  <button
                    type="button"
                    className="entity-list-page__menu-button"
                    tabIndex={tabIndex}
                    data-element={dataElement}
                    aria-haspopup={ariaHasPopup as "true"}
                    aria-expanded={ariaExpanded === "true"}
                    {...restAria}
                  >
                    <ShellIcon icon={IconDotsVertical} size={16} />
                  </button>
                );
              }}
            >
              {config.menuActions.map((action) => (
                <ActionPopoverItem key={action} onClick={() => undefined}>
                  {action}
                </ActionPopoverItem>
              ))}
            </ActionPopover>
          </span>

          {config.secondaryActionLabel ? (
            <ButtonNext variantType="secondary" size="medium">
              {config.secondaryActionLabel}
            </ButtonNext>
          ) : null}
          <ButtonNext variantType="primary" size="medium" onClick={onPrimaryAction}>
            {config.primaryActionLabel}
          </ButtonNext>
        </div>
      </header>

      <div className="entity-list-page__controls">
        {renderStatusControl ? (
          <div className="list-page__sticky-controls">
            {renderStatusControl({
              activeTabId,
              onTabChange: handleTabChange,
              statusOptions,
            })}
            <div className="list-page__tabs-bar list-page__tabs-bar--toolbar-only">
              <ListPageToolbar
                searchQuery={searchQuery}
                controlSize={toolbarControlSize}
                onSearchChange={(value) => {
                  setSearchQuery(value);
                  setPage(1);
                }}
                searchAriaLabel={config.searchAriaLabel}
                filterAriaLabel={config.filterAriaLabel}
                settingsAriaLabel={config.settingsAriaLabel}
                {...filterToolbarProps}
                {...exportToolbarProps}
                settings={
                  <ListPageColumnSettings
                    columns={toggleableColumns}
                    hiddenColumnIds={hiddenColumnIds}
                    onHiddenColumnIdsChange={setHiddenColumnIds}
                    settingsAriaLabel={config.settingsAriaLabel}
                    lockedColumnLabels={lockedColumnLabels}
                  />
                }
              />
            </div>
          </div>
        ) : (
          <div className="list-page__tabs-bar">
            <ListPageStatusControl
              activeId={activeTabId}
              ariaLabel={`${config.title} status`}
              onChange={handleTabChange}
              options={statusOptions}
            />
            <ListPageToolbar
              searchQuery={searchQuery}
              controlSize={toolbarControlSize}
              onSearchChange={(value) => {
                setSearchQuery(value);
                setPage(1);
              }}
              searchAriaLabel={config.searchAriaLabel}
              filterAriaLabel={config.filterAriaLabel}
              settingsAriaLabel={config.settingsAriaLabel}
              {...filterToolbarProps}
              {...exportToolbarProps}
              settings={
                <ListPageColumnSettings
                  columns={toggleableColumns}
                  hiddenColumnIds={hiddenColumnIds}
                  onHiddenColumnIdsChange={setHiddenColumnIds}
                  settingsAriaLabel={config.settingsAriaLabel}
                  lockedColumnLabels={lockedColumnLabels}
                />
              }
            />
          </div>
        )}

        <div id={activePanelId} role="tabpanel">
          <EntityListPanel
            activeTabId={activeTabId}
            config={config}
            columns={visibleColumns}
            page={page}
            pageSize={pageSize}
            searchQuery={searchQuery}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onRowClick={onRowClick}
            tableVariant={tableVariant}
            sortColumn={sortColumn ?? undefined}
            sortDirection={sortColumn ? sortDirection : undefined}
            onSort={sortColumn ? handleSort : undefined}
          />
        </div>
      </div>

      {useFilterSidebar ? (
        <ListPageFilterSidebar
          open={filterSidebarOpen}
          onClose={() => setFilterSidebarOpen(false)}
          ariaLabel={config.filterAriaLabel}
        />
      ) : null}
    </div>
  );
}
