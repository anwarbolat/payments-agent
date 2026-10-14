import { useState } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { Breadcrumbs, Crumb } from "carbon-react/lib/components/breadcrumbs";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import BusinessFeedTaskDetailsPanel from "../../components/business-feed/BusinessFeedTaskDetailsPanel";
import BusinessFeedTaskHistoryPanel from "../../components/business-feed/BusinessFeedTaskHistoryPanel";
import SegmentedPageTabList from "../../components/product-tabs/SegmentedPageTabList";
import { getBusinessFeedTaskPageData } from "../../data/businessFeedTaskPageData";
import { getBusinessFeedTaskPath, PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import "./business-feed-task-page.css";

type TaskPageView = "details" | "history";

const TASK_PAGE_TABS = [
  { id: "details", label: "Task details", panelId: "business-feed-task-details" },
  { id: "history", label: "Task history", panelId: "business-feed-task-history" },
] as const;

export default function BusinessFeedTaskPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const task = getBusinessFeedTaskPageData(taskId);
  const [searchParams, setSearchParams] = useSearchParams();
  const { startAgentHubTask } = useAskSageCopilot();
  const activeView: TaskPageView = searchParams.get("view") === "history" ? "history" : "details";
  const [lastUpdated, setLastUpdated] = useState<string>(
    task?.initialLastUpdated ?? "Today",
  );

  if (!task) return <Navigate to={PRODUCT_SHELL_ROUTES.businessFeedFull} replace />;

  const handleViewChange = (nextView: TaskPageView) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    if (nextView === "history") nextSearchParams.set("view", "history");
    else nextSearchParams.delete("view");
    setSearchParams(nextSearchParams);
  };

  const handleReview = () => {
    startAgentHubTask({
      id: `task-page-${task.id}`,
      title: task.title,
      timestamp: formatClockTime(9, 0),
      daysAgo: 0,
      lastMessage: task.description,
      status: "attention",
      workflowPrompt: task.workflowPrompt,
    });
  };

  const refreshHistory = () => {
    const currentTime = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());
    setLastUpdated(`Today at ${currentTime}`);
  };

  const activePanelId = TASK_PAGE_TABS.find((tab) => tab.id === activeView)?.panelId;

  return (
    <div className="business-feed-task-page" aria-label={task.title}>
      <main className="business-feed-task-page__wrapper">
        <Breadcrumbs>
          <Crumb href={PRODUCT_SHELL_ROUTES.home}>Home</Crumb>
          <Crumb href={PRODUCT_SHELL_ROUTES.businessFeedFull}>Business Feed</Crumb>
          <Crumb href={getBusinessFeedTaskPath(task.id)} isCurrent>
            {task.title}
          </Crumb>
        </Breadcrumbs>

        <header className="business-feed-task-page__header">
          <Typography variant="h1" as="h1" mb={0}>
            {task.title}
          </Typography>
          <div className="business-feed-task-page__actions">
            <ButtonNext variant="default" variantType="secondary" size="medium" onClick={handleReview}>
              {task.primaryActionLabel}
            </ButtonNext>
            {task.secondaryActionLabel ? (
              <ButtonNext variant="default" variantType="primary" size="medium" disabled>
                {task.secondaryActionLabel}
              </ButtonNext>
            ) : null}
          </div>
        </header>

        <section className="business-feed-task-page__summary-card" aria-label="Task summary">
          <dl>
            <div>
              <dt>Due date</dt>
              <dd>{task.dueDate}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd className="business-feed-task-page__status-pills">
                {task.statusLabels.map((label) => {
                  const isOverdue = label === "Overdue";
                  const isDueSoon = label === "Due soon";
                  const colorVariant = isOverdue
                    ? "negative"
                    : isDueSoon
                      ? "warning"
                      : "neutral";

                  return (
                    <Pill
                      key={label}
                      data-role="agent-hub-priority-pill"
                      data-visual-tone={isOverdue ? "negative-fill" : colorVariant}
                      pillRole="status"
                      size="S"
                      colorVariant={colorVariant}
                      fill={isOverdue}
                    >
                      {label}
                    </Pill>
                  );
                })}
              </dd>
            </div>
          </dl>
        </section>

        <SegmentedPageTabList
          ariaLabel="Task page view"
          tabs={TASK_PAGE_TABS}
          selectedTabId={activeView}
          onTabChange={handleViewChange}
        />

        <div id={activePanelId} role="tabpanel" aria-labelledby={`${activePanelId}-tab`}>
          {activeView === "details" ? (
            <BusinessFeedTaskDetailsPanel task={task} />
          ) : (
            <BusinessFeedTaskHistoryPanel
              lastUpdated={lastUpdated}
              entries={task.history}
              onRefresh={refreshHistory}
            />
          )}
        </div>
      </main>
    </div>
  );
}
