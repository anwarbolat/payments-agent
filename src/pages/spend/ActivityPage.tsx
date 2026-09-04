import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import Pager from "carbon-react/lib/components/pager";
import Typography from "carbon-react/lib/components/typography";
import ActivityFilterPanel from "../../components/activity/ActivityFilterPanel";
import ActivityTableRow from "../../components/activity/ActivityTableRow";
import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import ExpandableToolbarSearch from "../../components/toolbar/ExpandableToolbarSearch";
import usePagerTablerIcons from "../../hooks/usePagerTablerIcons";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import {
  ACTIVITY_PAGE,
  ACTIVITY_PAGE_SIZE_OPTIONS,
  ACTIVITY_TABS,
  type ActivityActorTabId,
} from "../../data/activityPageData";
import {
  createEmptyActivityListFilters,
  filterActivityTasks,
  flattenCompletedActivityTasks,
  getActivityTabCounts,
  type ActivityListFilters,
} from "../../utils/activityListFilters";
import "../../components/agent-hub/agent-hub.css";
import "../../components/list-page/list-page.css";
import "./invoices.css";
import "./activity-page.css";

function isActivityActorTabId(value: string | null): value is ActivityActorTabId {
  return ACTIVITY_TABS.some((tab) => tab.id === value);
}

/** Audit of completed work — searchable, filterable, paginated like invoicing. */
export default function ActivityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { taskSections, startAgentHubTask } = useAskSageCopilot();

  const tabFromUrl = searchParams.get("tab");
  const searchFromUrl = searchParams.get("q") ?? "";
  const activeTab: ActivityActorTabId = isActivityActorTabId(tabFromUrl)
    ? tabFromUrl
    : "all";

  const [page, setPage] = useState(1);
  const [pageTab, setPageTab] = useState(activeTab);
  if (pageTab !== activeTab) {
    setPageTab(activeTab);
    setPage(1);
  }

  const [pageSize, setPageSize] = useState<number>(ACTIVITY_PAGE.pageSize);
  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [filters, setFilters] = useState<ActivityListFilters>(createEmptyActivityListFilters);

  const completedTasks = useMemo(
    () => flattenCompletedActivityTasks(taskSections),
    [taskSections],
  );

  const counts = useMemo(() => getActivityTabCounts(completedTasks), [completedTasks]);

  const statusOptions = useMemo(
    () =>
      ACTIVITY_TABS.map((tab) => ({
        ...tab,
        label:
          tab.id === "all"
            ? `${tab.label} (${counts.all})`
            : `${tab.label} (${counts[tab.id]})`,
      })),
    [counts],
  );

  const filteredTasks = useMemo(
    () =>
      filterActivityTasks({
        tasks: completedTasks,
        actorTab: activeTab,
        searchQuery,
        filters,
      }),
    [activeTab, completedTasks, filters, searchQuery],
  );

  const pageStart = (page - 1) * pageSize;
  const rows = filteredTasks.slice(pageStart, pageStart + pageSize);
  const lastPage = Math.max(1, Math.ceil(filteredTasks.length / pageSize));
  const pagerRef = useRef<HTMLDivElement>(null);
  usePagerTablerIcons(pagerRef, page, lastPage);

  const hasSearch = searchQuery.trim().length > 0;
  const activePanelId = ACTIVITY_TABS.find((tab) => tab.id === activeTab)?.panelId;

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value == null || value === "") next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next, { replace: true });
  };

  const handleTabChange = (tabId: ActivityActorTabId) => {
    setPage(1);
    updateParams({ tab: tabId === "all" ? null : tabId });
  };

  const handleOpenTask = (task: Parameters<typeof startAgentHubTask>[0]) => {
    startAgentHubTask(task, { returnPath: PRODUCT_SHELL_ROUTES.activity });
  };

  return (
    <div className="activity-page" aria-label="Activity">
      <header className="activity-page__header agent-hub-page__hero">
        <div className="activity-page__heading agent-hub-page__intro">
          <div className="agent-hub-page__title-block">
            <Typography variant="h1" as="h1" mb={0}>
              {ACTIVITY_PAGE.title}
            </Typography>
            <Typography
              className="activity-page__subtitle"
              variant="p"
              as="p"
              mb={0}
              color="blackOpacity65"
            >
              {ACTIVITY_PAGE.description}
            </Typography>
          </div>
        </div>
      </header>

      <div className="activity-page__sticky-controls invoices-page__sticky-controls">
        <div className="list-page__tabs-bar">
          <ListPageStatusControl
            activeId={activeTab}
            ariaLabel="Activity by who completed it"
            onChange={handleTabChange}
            options={statusOptions}
          />
          <div className="list-page-toolbar" role="toolbar" aria-label="Activity list controls">
            <ExpandableToolbarSearch
              value={searchQuery}
              onChange={(value) => {
                setSearchQuery(value);
                setPage(1);
                updateParams({ q: value });
              }}
              ariaLabel={ACTIVITY_PAGE.searchAriaLabel}
            />
            <ActivityFilterPanel
              filters={filters}
              onFiltersChange={(next) => {
                setFilters(next);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div id={activePanelId} role="tabpanel" aria-label={`${activeTab} activity`}>
        {filteredTasks.length === 0 ? (
          <div className="list-page__empty">
            <Typography variant="h3" as="h2" mb={1}>
              {hasSearch ? "No matching activity" : "No completed activity yet"}
            </Typography>
            <Typography variant="p" as="p" m={0} color="var(--colorsUtilityYin065)">
              {hasSearch
                ? "Try a different search term or clear your filters."
                : "When you or Sage Copilot complete work, it will appear here."}
            </Typography>
          </div>
        ) : (
          <div className="activity-page__table-block">
            <div className="list-page-table list-page-table--activity">
              <FlatTable caption="Activity audit" colorTheme="transparent-base" size="medium">
                <FlatTableHead>
                  <FlatTableRow>
                    <FlatTableHeader scope="col">Activity</FlatTableHeader>
                    <FlatTableHeader scope="col">Actioned by</FlatTableHeader>
                    <FlatTableHeader scope="col" align="right">
                      When
                    </FlatTableHeader>
                  </FlatTableRow>
                </FlatTableHead>
                <FlatTableBody>
                  {rows.map((task, index) => (
                    <ActivityTableRow
                      key={task.id}
                      task={task}
                      isHighlighted={pageStart + index < ACTIVITY_PAGE.highlightedRowCount}
                      onOpen={handleOpenTask}
                    />
                  ))}
                </FlatTableBody>
              </FlatTable>
            </div>
            {filteredTasks.length > ACTIVITY_PAGE.pageSize ? (
              <div ref={pagerRef} className="list-page__pager">
                <Pager
                  currentPage={page}
                  totalRecords={filteredTasks.length}
                  pageSize={pageSize}
                  pageSizeSelectionOptions={[...ACTIVITY_PAGE_SIZE_OPTIONS]}
                  onPagination={(nextPage, nextPageSize) => {
                    setPage(nextPage);
                    setPageSize(nextPageSize);
                  }}
                  showPageSizeSelection
                  size="small"
                />
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
