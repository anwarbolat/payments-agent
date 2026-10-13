import { useCallback, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Breadcrumbs, Crumb } from "carbon-react/lib/components/breadcrumbs";
import Pager from "carbon-react/lib/components/pager";
import Typography from "carbon-react/lib/components/typography";
import { AgentHubComposerProvider } from "../../components/agent-hub/agentHubComposerContext";
import BusinessFeedEmptyState from "../../components/business-feed/BusinessFeedEmptyState";
import BusinessFeedTaskList from "../../components/business-feed/BusinessFeedTaskList";
import WorkQueueExpandedTaskCard from "../../components/business-feed/WorkQueueExpandedTaskCard";
import WorkQueuePriorityTaskCard from "../../components/business-feed/WorkQueuePriorityTaskCard";
import SubtleMultiActionButton from "../../components/list-page/SubtleMultiActionButton";
import SegmentedPageTabList from "../../components/product-tabs/SegmentedPageTabList";
import type { BusinessFeedOverviewTask } from "../../data/businessFeedOverviewTasks";
import { BUSINESS_FEED_FULL_PAGE } from "../../data/businessFeedFullPageData";
import {
  WORK_QUEUE_ACTIVITY_ITEMS,
  WORK_QUEUE_PAGE_SIZE_OPTIONS,
  WORK_QUEUE_TODO_ITEMS,
  type WorkQueueItem,
  type WorkQueuePriorityTask,
} from "../../data/businessFeedWorkQueueData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import usePagerTablerIcons from "../../hooks/usePagerTablerIcons";
import { formatClockTime } from "../../utils/mockDates";
import "../../components/agent-hub/agent-hub.css";
import "../../components/list-page/list-page.css";
import "./ask-sage-copilot.css";
import "./business-feed-full-page.css";

type WorkQueueView = "todo" | "activity";

const WORK_QUEUE_TABS = [
  { id: "todo", label: "To do", panelId: "work-queue-todo-panel" },
  { id: "activity", label: "Activity", panelId: "work-queue-activity-panel" },
] as const;

function taskSummary(task: BusinessFeedOverviewTask) {
  return `${task.summaryBeforeEmphasis}${task.summaryEmphasis}${task.summaryAfterEmphasis}`;
}

/** Full Business Feed page, composed from the app's existing task patterns. */
export default function BusinessFeedFullPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { startAgentHubTask, dismissChatIfOpen, sendPrompt } = useAskSageCopilot();
  const activeView: WorkQueueView = searchParams.get("view") === "activity" ? "activity" : "todo";
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dismissedTaskIds, setDismissedTaskIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const visibleItems = useMemo<readonly WorkQueueItem[]>(() => {
    const source: readonly WorkQueueItem[] =
      activeView === "todo"
        ? WORK_QUEUE_TODO_ITEMS
        : WORK_QUEUE_ACTIVITY_ITEMS.map((task) => ({
            kind: "compact" as const,
            id: task.id,
            task,
          }));
    return source.filter((item) => !dismissedTaskIds.has(item.id));
  }, [activeView, dismissedTaskIds]);

  const lastPage = Math.max(1, Math.ceil(visibleItems.length / pageSize));
  const visiblePage = Math.min(page, lastPage);
  const pageStart = (visiblePage - 1) * pageSize;
  const pageItems = visibleItems.slice(pageStart, pageStart + pageSize);
  const priorityItems = pageItems.filter(
    (item): item is WorkQueuePriorityTask => item.kind === "priority",
  );
  const groupedItems = pageItems.filter((item) => item.kind !== "priority");
  const pagerRef = useRef<HTMLDivElement>(null);
  usePagerTablerIcons(pagerRef, visiblePage, lastPage);

  const openTask = useCallback(
    (task: BusinessFeedOverviewTask) => {
      dismissChatIfOpen();
      startAgentHubTask({
        id: task.id,
        title: task.title,
        timestamp: formatClockTime(9, 0),
        daysAgo: 0,
        lastMessage: taskSummary(task),
        status: "attention",
        workflowPrompt: task.workflowPrompt,
        seededWorkflowId: task.seededWorkflowId,
      });
    },
    [dismissChatIfOpen, startAgentHubTask],
  );

  const openPriorityTask = useCallback(
    (task: WorkQueuePriorityTask) => {
      dismissChatIfOpen();
      startAgentHubTask({
        id: task.id,
        title: task.title,
        timestamp: formatClockTime(9, 0),
        daysAgo: 0,
        lastMessage: task.summary,
        status: "attention",
        workflowPrompt: task.workflowPrompt,
      });
    },
    [dismissChatIfOpen, startAgentHubTask],
  );

  const dismissTask = useCallback((taskId: string) => {
    setDismissedTaskIds((previous) => new Set(previous).add(taskId));
  }, []);

  const openDetails = useCallback(
    (task: BusinessFeedOverviewTask) => {
      if (task.detailsPath) navigate(task.detailsPath);
    },
    [navigate],
  );

  const handleViewChange = (nextView: WorkQueueView) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    if (nextView === "activity") {
      nextSearchParams.set("view", "activity");
    } else {
      nextSearchParams.delete("view");
    }
    setSearchParams(nextSearchParams);
    setPage(1);
  };

  const activePanelId = WORK_QUEUE_TABS.find((tab) => tab.id === activeView)?.panelId;

  return (
    <AgentHubComposerProvider>
      <div className="business-feed-full-page" aria-label={BUSINESS_FEED_FULL_PAGE.title}>
        <main className="business-feed-full-page__wrapper">
          <div className="business-feed-full-page__breadcrumbs">
            <Breadcrumbs>
              <Crumb href={PRODUCT_SHELL_ROUTES.home}>Home</Crumb>
              <Crumb href={PRODUCT_SHELL_ROUTES.businessFeedFull} isCurrent>
                Work queue
              </Crumb>
            </Breadcrumbs>
          </div>

          <header className="business-feed-full-page__header">
            <div className="business-feed-full-page__heading">
              <Typography variant="h1" as="h1" mb={0}>
                {BUSINESS_FEED_FULL_PAGE.title}
              </Typography>
              <Typography className="business-feed-full-page__subtitle" variant="p" as="p" mb={0}>
                {BUSINESS_FEED_FULL_PAGE.intro}
              </Typography>
            </div>
            <div className="business-feed-full-page__create-action">
              <SubtleMultiActionButton
                text="Create"
                ariaLabel="Create new"
                actions={[
                  { label: "Agent", onClick: () => navigate(PRODUCT_SHELL_ROUTES.agents) },
                  {
                    label: "Task",
                    onClick: () => sendPrompt("Help me create a new task for my business."),
                  },
                ]}
              />
            </div>
          </header>

          <SegmentedPageTabList
            ariaLabel="Work queue view"
            tabs={WORK_QUEUE_TABS}
            selectedTabId={activeView}
            onTabChange={handleViewChange}
          />

          <section
            id={activePanelId}
            className="business-feed-full-page__content"
            role="tabpanel"
            aria-labelledby={`${activePanelId}-tab`}
          >
            {visibleItems.length === 0 ? (
              <BusinessFeedEmptyState
                title={activeView === "todo" ? "You’re all caught up" : "No activity yet"}
                description={
                  activeView === "todo"
                    ? "New work will appear here when it needs your attention."
                    : "Completed work will appear here."
                }
              />
            ) : (
              <>
                {priorityItems.map((task) => (
                  <WorkQueuePriorityTaskCard
                    key={task.id}
                    task={task}
                    onOpen={openPriorityTask}
                    onDismiss={dismissTask}
                  />
                ))}

                {groupedItems.length > 0 ? (
                  <div className="work-queue-task-group">
                    {groupedItems.map((item) =>
                      item.kind === "expanded" ? (
                        <div key={item.id} className="work-queue-task-group__expanded">
                          <WorkQueueExpandedTaskCard
                            task={item.task}
                            onOpen={openTask}
                            onDismiss={dismissTask}
                          />
                        </div>
                      ) : (
                      <BusinessFeedTaskList
                        key={item.id}
                        variant="embedded"
                        tasks={[item.task]}
                        onDetails={openDetails}
                        onPrimaryAction={openTask}
                        onDismiss={(task) => dismissTask(task.id)}
                      />
                      ),
                    )}
                  </div>
                ) : null}
              </>
            )}
          </section>

          {visibleItems.length > 0 ? (
            <div ref={pagerRef} className="list-page__pager work-queue__pager">
              <Pager
                currentPage={visiblePage}
                totalRecords={visibleItems.length}
                pageSize={pageSize}
                pageSizeSelectionOptions={WORK_QUEUE_PAGE_SIZE_OPTIONS}
                onPagination={(nextPage, nextPageSize) => {
                  setPage(nextPage);
                  setPageSize(nextPageSize);
                }}
                showPageSizeSelection
                size="small"
              />
            </div>
          ) : null}
        </main>
      </div>
    </AgentHubComposerProvider>
  );
}
