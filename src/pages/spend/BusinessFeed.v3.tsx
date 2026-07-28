import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AgentHubActivityPanel } from "../../components/agent-hub/AgentHubActivityPanel";
import { AgentHubContent } from "../../components/agent-hub/AgentHubContent";
import {
  AgentHubFeedForYouSkeleton,
  AgentHubFeedLatestActivitySkeleton,
} from "../../components/agent-hub/AgentHubFeedV3Skeleton";
import { AgentHubFeedV3TabBar } from "../../components/agent-hub/AgentHubFeedTabBar";
import { AgentHubPriorityPod } from "../../components/agent-hub/AgentHubPriorityPod";
import RouteFallback from "../../components/RouteFallback";
import {
  AGENT_HUB_FEED_SECTION_FOR_YOU,
  AGENT_HUB_FEED_V3_EXCLUDED_TASK_IDS,
  type AgentHubFeedV3TabId,
} from "../../data/agentHubFeedTabsData";
import { buildAgentHubV3LatestActivityTasks } from "../../data/agentHubV3ActivityData";
import {
  AGENT_HUB_PRIORITY_POD_V2_BANKING,
  AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN,
  AGENT_HUB_PRIORITY_POD_V3_MORNING,
  AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK,
  type AgentHubPriorityPod as AgentHubPriorityPodData,
} from "../../data/agentHubPriorityPodData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import { formatTimeOfDayAdminPodTitle, formatTimeOfDayGreeting } from "../../utils/timeOfDayGreeting";
import { formatClockTime } from "../../utils/mockDates";
import {
  collapseAgentHubFeedSections,
  filterAgentHubSectionsForFeedTab,
  omitAgentHubTasksFromSections,
} from "../../utils/agentHubFeedTabs";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";

const AskSageChatView = lazy(() => import("./AskSageChatView"));

/** v3 task source; the visible destinations are For you, Pinned, and Snoozed. */
const FEED_TAB = "todo" as const;
const TODO_FILTER = "all" as const;

/** PROTOTYPE: simulated load for For you pods + Latest activity — replace with real API readiness */
const FEED_V2_DEFERRED_SECTIONS_MS = 450;

/**
 * Business feed — Agent Hub landing with task board; drills into Copilot chat on demand.
 * Uses the standard product shell sidebar and header like any other main nav page.
 */
export default function BusinessFeed() {
  const { chat, view, taskName, taskSections, sendPrompt, startAgentHubTask, toggleAgentHubTaskPin, closeChat } =
    useAskSageCopilot();
  const [isDeferredSectionsLoading, setIsDeferredSectionsLoading] = useState(true);
  const [pinnedPodIds, setPinnedPodIds] = useState<ReadonlySet<string>>(() => new Set());
  const [snoozedPodReturnTimes, setSnoozedPodReturnTimes] = useState<ReadonlyMap<string, Date>>(
    () => new Map(),
  );
  const [activeFeedTab, setActiveFeedTab] = useState<AgentHubFeedV3TabId>("for-you");

  const unsnoozePriorityPod = useCallback((podId: string) => {
    setSnoozedPodReturnTimes((previous) => {
      if (!previous.has(podId)) return previous;
      const next = new Map(previous);
      next.delete(podId);
      return next;
    });
  }, []);

  // Pinned and snoozed are mutually exclusive: pinning brings an item back to hand
  const togglePriorityPodPin = useCallback(
    (podId: string) => {
      setPinnedPodIds((previous) => {
        const next = new Set(previous);
        if (next.has(podId)) {
          next.delete(podId);
        } else {
          next.add(podId);
        }
        return next;
      });
      unsnoozePriorityPod(podId);
    },
    [unsnoozePriorityPod],
  );

  const snoozePriorityPod = useCallback((podId: string, returnsAt: Date) => {
    setSnoozedPodReturnTimes((previous) => new Map(previous).set(podId, returnsAt));
    setPinnedPodIds((previous) => {
      if (!previous.has(podId)) return previous;
      const next = new Set(previous);
      next.delete(podId);
      return next;
    });
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setIsDeferredSectionsLoading(false),
      FEED_V2_DEFERRED_SECTIONS_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, []);

  const taskSectionsWithoutV3Excluded = useMemo(
    () =>
      omitAgentHubTasksFromSections(
      taskSections,
      AGENT_HUB_FEED_V3_EXCLUDED_TASK_IDS,
      ),
    [taskSections],
  );

  const filteredTaskSections = useMemo(() => {
    const filtered = filterAgentHubSectionsForFeedTab(
      taskSectionsWithoutV3Excluded,
      FEED_TAB,
      TODO_FILTER,
    );
    return collapseAgentHubFeedSections(filtered, FEED_TAB, TODO_FILTER);
  }, [taskSectionsWithoutV3Excluded]);

  const snoozedTaskSections = useMemo(
    () =>
      filterAgentHubSectionsForFeedTab(
        taskSectionsWithoutV3Excluded,
        FEED_TAB,
        "snoozed",
      ),
    [taskSectionsWithoutV3Excluded],
  );

  const { pinnedFeedTasks, forYouTaskSections } = useMemo(() => {
    const streamTasks = filteredTaskSections.flatMap((section) => section.tasks);
    const pinnedTasks = streamTasks.filter((task) => task.pinned);
    const forYouTasks = streamTasks.filter((task) => !task.pinned);
    const viewAllSource = filteredTaskSections.find((section) => section.viewAllLabel);

    if (forYouTasks.length === 0) {
      return { pinnedFeedTasks: pinnedTasks, forYouTaskSections: [] as typeof filteredTaskSections };
    }

    return {
      pinnedFeedTasks: pinnedTasks,
      forYouTaskSections: [
        {
          id: "feed-stream",
          title: "To do",
          tasks: forYouTasks,
          viewAllLabel: viewAllSource?.viewAllLabel,
          viewAllPath: viewAllSource?.viewAllPath,
        },
      ],
    };
  }, [filteredTaskSections]);

  // PROTOTYPE: fixed anchor so Latest activity “2 min ago” matches when the feed opened
  const latestActivityReferenceTime = useMemo(() => new Date(), []);

  // v2's Activity tab history, condensed into the Latest activity rail (v3 omits For you duplicates)
  const latestActivityTasks = useMemo(
    () => buildAgentHubV3LatestActivityTasks(taskSections, latestActivityReferenceTime),
    [taskSections, latestActivityReferenceTime],
  );

  const pageTitle = useMemo(() => {
    const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";
    return formatTimeOfDayGreeting(firstName);
  }, []);

  const morningAdminPod = useMemo(
    () => ({
      ...AGENT_HUB_PRIORITY_POD_V3_MORNING,
      title: formatTimeOfDayAdminPodTitle(),
    }),
    [],
  );

  const payingSuppliersTask = useMemo(
    () =>
      taskSections.flatMap((section) => section.tasks).find((task) => task.id === "task-paying-suppliers"),
    [taskSections],
  );

  const vatReturnTask = useMemo(
    () => taskSections.flatMap((section) => section.tasks).find((task) => task.id === "task-2"),
    [taskSections],
  );

  const startMorningAdminWorkflow = () => {
    const pod = morningAdminPod;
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

  const startVatReturnWorkflow = () => {
    if (vatReturnTask) {
      startAgentHubTask(vatReturnTask);
      return;
    }
    startAgentHubTask({
      id: AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN.id ?? "v2-vat-return",
      title: AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN.title,
      timestamp: formatClockTime(9, 5),
      daysAgo: 0,
      lastMessage: AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN.subtitle,
      status: "attention",
      seededWorkflowId: AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN.seededWorkflowId,
      workflowPrompt: AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN.ctaPrompt,
    });
  };

  // Banking review starts fresh rather than seeded — the user answers each question in turn
  const startBankReviewWorkflow = () => {
    startAgentHubTask({
      id: AGENT_HUB_PRIORITY_POD_V2_BANKING.id ?? "v2-bank-transaction-review",
      title: AGENT_HUB_PRIORITY_POD_V2_BANKING.title,
      timestamp: formatClockTime(7, 40),
      daysAgo: 0,
      lastMessage: AGENT_HUB_PRIORITY_POD_V2_BANKING.subtitle,
      status: "attention",
      workflowPrompt: AGENT_HUB_PRIORITY_POD_V2_BANKING.ctaPrompt,
    });
  };

  const showChatView = view === "chat";
  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;

  const renderPriorityPod = useCallback(
    (pod: AgentHubPriorityPodData, onContinue: () => void) => {
      const podId = pod.id ?? pod.title;
      return (
        <AgentHubPriorityPod
          key={podId}
          titleAs="h3"
          showActionsMenu
          pod={pod}
          pinned={pinnedPodIds.has(podId)}
          onTogglePin={() => togglePriorityPodPin(podId)}
          snoozedUntil={snoozedPodReturnTimes.get(podId) ?? null}
          onSnooze={(returnsAt) => snoozePriorityPod(podId, returnsAt)}
          onUnsnooze={() => unsnoozePriorityPod(podId)}
          onContinue={onContinue}
        />
      );
    },
    [
      pinnedPodIds,
      snoozePriorityPod,
      snoozedPodReturnTimes,
      togglePriorityPodPin,
      unsnoozePriorityPod,
    ],
  );

  const priorityPods = useMemo(
    () => [
      {
        pod: AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN,
        onContinue: startVatReturnWorkflow,
      },
      {
        pod: morningAdminPod,
        onContinue: startMorningAdminWorkflow,
      },
      {
        pod: AGENT_HUB_PRIORITY_POD_V2_BANKING,
        onContinue: startBankReviewWorkflow,
      },
      {
        pod: AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK,
        onContinue: () => {
          if (payingSuppliersTask) {
            startAgentHubTask(payingSuppliersTask);
            return;
          }
          sendPrompt(AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK.ctaPrompt);
        },
      },
    ],
    [
      morningAdminPod,
      payingSuppliersTask,
      sendPrompt,
      startAgentHubTask,
      vatReturnTask,
    ],
  );

  const { pinnedFeedLead, snoozedFeedLead, forYouLead, snoozedPodCount } = useMemo(() => {
    if (isDeferredSectionsLoading) {
      const skeleton = <AgentHubFeedForYouSkeleton />;
      return {
        pinnedFeedLead: null,
        snoozedFeedLead: null,
        forYouLead: skeleton,
        snoozedPodCount: 0,
      };
    }

    const snoozedEntries = priorityPods.filter(({ pod }) =>
      snoozedPodReturnTimes.has(pod.id ?? pod.title),
    );
    const pinnedEntries = priorityPods.filter(
      ({ pod }) =>
        !snoozedPodReturnTimes.has(pod.id ?? pod.title) &&
        pinnedPodIds.has(pod.id ?? pod.title),
    );
    const forYouEntries = priorityPods.filter(
      ({ pod }) =>
        !snoozedPodReturnTimes.has(pod.id ?? pod.title) &&
        !pinnedPodIds.has(pod.id ?? pod.title),
    );

    const podList = (entries: typeof priorityPods) =>
      entries.length > 0 ? (
        <>{entries.map(({ pod, onContinue }) => renderPriorityPod(pod, onContinue))}</>
      ) : null;

    return {
      pinnedFeedLead: podList(pinnedEntries),
      snoozedFeedLead: podList(snoozedEntries),
      forYouLead: podList(forYouEntries),
      snoozedPodCount: snoozedEntries.length,
    };
  }, [
    isDeferredSectionsLoading,
    pinnedPodIds,
    priorityPods,
    renderPriorityPod,
    snoozedPodReturnTimes,
  ]);

  const pinnedItemCount = pinnedPodIds.size + pinnedFeedTasks.length;
  const snoozedItemCount =
    snoozedPodCount +
    snoozedTaskSections.reduce((count, section) => count + section.tasks.length, 0);

  const showFeedTabs = pinnedItemCount > 0 || snoozedItemCount > 0;
  const visibleFeedTab = showFeedTabs ? activeFeedTab : "for-you";

  const activeFeedContent = useMemo(() => {
    if (visibleFeedTab === "pinned") {
      const sections =
        pinnedFeedTasks.length > 0
          ? [{ id: "feed-pinned", title: "Pinned", tasks: pinnedFeedTasks }]
          : [];
      return {
        lead: pinnedFeedLead,
        sections,
        emptyMessage:
          !pinnedFeedLead && sections.length === 0
            ? "Pin items from For you to keep them here."
            : undefined,
      };
    }

    if (visibleFeedTab === "snoozed") {
      return {
        lead: snoozedFeedLead,
        sections: snoozedTaskSections,
        emptyMessage:
          !snoozedFeedLead && snoozedTaskSections.length === 0
            ? "Snoozed items will appear here until they’re due again."
            : undefined,
      };
    }

    return {
      lead: forYouLead,
      sections: forYouTaskSections,
      emptyMessage: undefined,
    };
  }, [
    forYouLead,
    forYouTaskSections,
    pinnedFeedLead,
    pinnedFeedTasks,
    snoozedFeedLead,
    snoozedTaskSections,
    visibleFeedTab,
  ]);

  const latestActivityAside = isDeferredSectionsLoading ? (
    <AgentHubFeedLatestActivitySkeleton tasks={latestActivityTasks} maxItems={6} />
  ) : (
    <AgentHubActivityPanel
      tasks={latestActivityTasks}
      maxItems={6}
      onStartTask={startAgentHubTask}
    />
  );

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
          <div className="ask-sage__hub ask-sage__hub--loaded">
            <AgentHubContent
              className="agent-hub-page ask-sage__agent-hub agent-hub-page--feed-tabs"
              title={pageTitle}
              taskSections={activeFeedContent.sections}
              hideSectionHeadings
              feedTabBar={
                showFeedTabs ? (
                  <AgentHubFeedV3TabBar
                    activeTab={visibleFeedTab}
                    pinnedCount={pinnedItemCount}
                    snoozedCount={snoozedItemCount}
                    onTabChange={setActiveFeedTab}
                  />
                ) : undefined
              }
              feedSectionTitle={
                showFeedTabs ? undefined : AGENT_HUB_FEED_SECTION_FOR_YOU
              }
              feedEmptyMessage={activeFeedContent.emptyMessage}
              composerVariant="feed-v3"
              feedLead={activeFeedContent.lead}
              asideContent={latestActivityAside}
              onSendPrompt={sendPrompt}
              onStartTask={startAgentHubTask}
              onToggleTaskPin={toggleAgentHubTaskPin}
            />
          </div>
        )}
      </section>
    </div>
  );
}
