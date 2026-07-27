import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AgentHubActivityPanel } from "../../components/agent-hub/AgentHubActivityPanel";
import { AgentHubContent } from "../../components/agent-hub/AgentHubContent";
import { AgentHubFeedV3Skeleton } from "../../components/agent-hub/AgentHubFeedV3Skeleton";
import { AgentHubPriorityPod } from "../../components/agent-hub/AgentHubPriorityPod";
import RouteFallback from "../../components/RouteFallback";
import { AGENT_HUB_FEED_SECTION_FOR_YOU, AGENT_HUB_FEED_V3_EXCLUDED_TASK_IDS } from "../../data/agentHubFeedTabsData";
import { buildAgentHubV3LatestActivityTasks } from "../../data/agentHubV3ActivityData";
import {
  AGENT_HUB_PRIORITY_POD_V3_MORNING,
  AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK,
  AGENT_HUB_PRIORITY_POD_V3_VAT_THRESHOLD,
} from "../../data/agentHubPriorityPodData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import { formatTimeOfDayGreeting } from "../../utils/timeOfDayGreeting";
import { formatClockTime } from "../../utils/mockDates";
import {
  collapseAgentHubFeedSections,
  filterAgentHubSectionsForFeedTab,
  omitAgentHubTasksFromSections,
} from "../../utils/agentHubFeedTabs";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";

const AskSageChatView = lazy(() => import("./AskSageChatView"));

/** v3 — To do stream only (no tab bar, no All / Pinned / Snoozed filters). */
const FEED_TAB = "todo" as const;
const TODO_FILTER = "all" as const;

/** PROTOTYPE: simulated hub load — replace with real API readiness */
const FEED_V3_HUB_LOAD_MS = 1000;

/**
 * Business feed — Agent Hub landing with task board; drills into Copilot chat on demand.
 * Uses the standard product shell sidebar and header like any other main nav page.
 */
export default function BusinessFeed() {
  const { chat, view, taskName, taskSections, sendPrompt, startAgentHubTask, toggleAgentHubTaskPin, closeChat } =
    useAskSageCopilot();
  const [isHubLoading, setIsHubLoading] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setIsHubLoading(false), FEED_V3_HUB_LOAD_MS);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const filteredTaskSections = useMemo(() => {
    const withoutV3Excluded = omitAgentHubTasksFromSections(
      taskSections,
      AGENT_HUB_FEED_V3_EXCLUDED_TASK_IDS,
    );
    const filtered = filterAgentHubSectionsForFeedTab(
      withoutV3Excluded,
      FEED_TAB,
      TODO_FILTER,
    );
    return collapseAgentHubFeedSections(filtered, FEED_TAB, TODO_FILTER);
  }, [taskSections]);

  // v2's Activity tab history, condensed into the Latest activity rail (v3 omits For you duplicates)
  const latestActivityTasks = useMemo(
    () => buildAgentHubV3LatestActivityTasks(taskSections),
    [taskSections],
  );

  const pageTitle = useMemo(() => {
    const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";
    return formatTimeOfDayGreeting(firstName);
  }, []);

  const payingSuppliersTask = useMemo(
    () =>
      taskSections.flatMap((section) => section.tasks).find((task) => task.id === "task-paying-suppliers"),
    [taskSections],
  );

  const vatThresholdTask = useMemo(
    () => taskSections.flatMap((section) => section.tasks).find((task) => task.id === "task-5"),
    [taskSections],
  );

  const startMorningAdminWorkflow = () => {
    const pod = AGENT_HUB_PRIORITY_POD_V3_MORNING;
    startAgentHubTask({
      id: pod.id ?? "v3-morning-admin",
      title: pod.title,
      timestamp: formatClockTime(9, 5),
      daysAgo: 0,
      lastMessage: pod.subtitle,
      status: "attention",
      seededWorkflowId: pod.seededWorkflowId,
      workflowPrompt: pod.ctaPrompt,
    });
  };

  const showChatView = view === "chat";
  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;

  return (
    <div
      className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3${
        showChatView && chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${showChatView && chat.isFullScreen ? " ask-sage--fullscreen" : ""}`}
    >
      <section
        className="ask-sage__workspace"
        aria-label={showChatView ? "Ask Sage Copilot chat" : "Business feed"}
      >
        {showChatView ? (
          <Suspense fallback={<RouteFallback />}>
            <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
          </Suspense>
        ) : (
          <div className={`ask-sage__hub${isHubLoading ? "" : " ask-sage__hub--loaded"}`}>
            {isHubLoading ? (
              <AgentHubFeedV3Skeleton />
            ) : (
              <AgentHubContent
              className="agent-hub-page ask-sage__agent-hub agent-hub-page--feed-tabs"
              title={pageTitle}
              taskSections={filteredTaskSections}
              // To do is one continuous list (no Today / Yesterday headings)
              hideSectionHeadings
              feedSectionTitle={AGENT_HUB_FEED_SECTION_FOR_YOU}
              composerVariant="feed-v3"
              feedLead={
                <>
                  <AgentHubPriorityPod
                    titleAs="h3"
                    showActionsMenu
                    pod={AGENT_HUB_PRIORITY_POD_V3_MORNING}
                    onContinue={startMorningAdminWorkflow}
                  />
                  <AgentHubPriorityPod
                    titleAs="h3"
                    showActionsMenu
                    pod={AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK}
                    onContinue={() => {
                      if (payingSuppliersTask) {
                        startAgentHubTask(payingSuppliersTask);
                        return;
                      }
                      sendPrompt(AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK.ctaPrompt);
                    }}
                  />
                  <AgentHubPriorityPod
                    titleAs="h3"
                    showActionsMenu
                    pod={AGENT_HUB_PRIORITY_POD_V3_VAT_THRESHOLD}
                    onContinue={() => {
                      if (vatThresholdTask) {
                        startAgentHubTask(vatThresholdTask);
                        return;
                      }
                      sendPrompt(AGENT_HUB_PRIORITY_POD_V3_VAT_THRESHOLD.ctaPrompt);
                    }}
                  />
                </>
              }
              asideContent={
                <AgentHubActivityPanel
                  tasks={latestActivityTasks}
                  maxItems={6}
                  onStartTask={startAgentHubTask}
                />
              }
              onSendPrompt={sendPrompt}
              onStartTask={startAgentHubTask}
              onToggleTaskPin={toggleAgentHubTaskPin}
            />
            )}
          </div>
        )}
      </section>
    </div>
  );
}
