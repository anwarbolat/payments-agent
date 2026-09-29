import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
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
import ListPageToolbar from "./ListPageToolbar";
import "./list-page.css";
import "./entity-list-page.css";

type EntityListPageProps = {
  config: EntityListPageConfig;
  onRowClick?: (row: EntityListRow) => void;
  /** Clients passes `minimal` for shorter rows; other entity lists use the default. */
  tableVariant?: EntityListTableVariant;
  /** Primary header action (e.g. New customer). */
  onPrimaryAction?: () => void;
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
}: EntityListPageProps) {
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

  const handleTabChange = (tabId: string) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set("tab", tabId);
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
            <ActionPopover aria-label={config.menuAriaLabel}>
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
        <div className="list-page__tabs-bar">
          <ListPageStatusControl
            activeId={activeTabId}
            ariaLabel={`${config.title} status`}
            onChange={handleTabChange}
            options={statusOptions}
          />

          <ListPageToolbar
            searchQuery={searchQuery}
            onSearchChange={(value) => {
              setSearchQuery(value);
              setPage(1);
            }}
            searchAriaLabel={config.searchAriaLabel}
            filterAriaLabel={config.filterAriaLabel}
            settingsAriaLabel={config.settingsAriaLabel}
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
          />
        </div>
      </div>
    </div>
  );
}
