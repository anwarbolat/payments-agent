import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  ENTITY_LIST_PAGE_SIZE,
  type EntityListPageConfig,
} from "../../data/entityListPagesData";
import EntityListPanel from "./EntityListPanel";
import ListPageStatusControl from "./ListPageStatusControl";
import ListPageToolbar from "./ListPageToolbar";
import "./list-page.css";
import "./entity-list-page.css";

type EntityListPageProps = {
  config: EntityListPageConfig;
};

/**
 * Reusable Invoices-style listing frame.
 * Page wrappers provide content like a configured component instance in Figma.
 */
export default function EntityListPage({ config }: EntityListPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const searchFromUrl = searchParams.get("q") ?? "";
  const activeTabId = config.tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab!
    : config.defaultTabId;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(ENTITY_LIST_PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState(searchFromUrl);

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

          <ButtonNext variantType="secondary" size="medium">
            {config.secondaryActionLabel}
          </ButtonNext>
          <ButtonNext variantType="primary" size="medium">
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
          />
        </div>

        <div id={activePanelId} role="tabpanel">
          <EntityListPanel
            activeTabId={activeTabId}
            config={config}
            page={page}
            pageSize={pageSize}
            searchQuery={searchQuery}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </div>
    </div>
  );
}
