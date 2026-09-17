import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import type { AgentHubComposerSendMetadata } from "../../components/agent-hub/AgentHubComposer";
import { AgentHubContent } from "../../components/agent-hub/AgentHubContent";
import { AgentHubFeedForYouSkeleton } from "../../components/agent-hub/AgentHubFeedV3Skeleton";
import { AgentHubFeedTaskFilter } from "../../components/agent-hub/AgentHubFeedTaskFilter";
import { AgentHubPriorityPod } from "../../components/agent-hub/AgentHubPriorityPod";
import BusinessSnapshotPanel from "../../components/business-snapshot/BusinessSnapshotPanel";
import RouteFallback from "../../components/RouteFallback";
import {
  AGENT_HUB_FEED_SECTION_FOR_YOU,
  AGENT_HUB_FEED_SECTION_PINNED,
  AGENT_HUB_FEED_SECTION_SNOOZED,
  AGENT_HUB_FEED_V3_EXCLUDED_TASK_IDS,
} from "../../data/agentHubFeedTabsData";
import {
  AGENT_HUB_FEED_TASK_THEMES,
  isAgentHubFeedItemVisibleForThemes,
} from "../../data/agentHubFeedTaskThemes";
import {
  AGENT_HUB_PRIORITY_POD_V2_BANKING,
  AGENT_HUB_PRIORITY_POD_V2_DAILY_BRIEFING,
  AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN,
  AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK,
  formatBankReviewChatTitle,
  type AgentHubPriorityPod as AgentHubPriorityPodData,
} from "../../data/agentHubPriorityPodData";
import {
  ROSE_HOME_POD_PRIYA_VAT_REPLY,
  shouldShowRosePriyaReplyHomeCard,
} from "../../data/vatAskPriyaHandoff";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { isAccountantGlobalV2Home } from "../../data/globalNavigation";
import { AGENT_HUB_COMPOSER_PLACEHOLDER_EXAMPLES_V2 } from "../../data/agentHubComposerPlaceholderExamples";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import { formatTimeOfDayBriefingPodTitle, formatTimeOfDayGreeting } from "../../utils/timeOfDayGreeting";
import { formatClockTime } from "../../utils/mockDates";
import {
  collapseAgentHubFeedSections,
  filterAgentHubSectionsForFeedTab,
  omitAgentHubTasksFromSections,
} from "../../utils/agentHubFeedTabs";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";

const AskSageChatView = lazy(() => import("./AskSageChatView"));

/** v3 task source — Pinned / Snoozed appear as sections only when they have items */
const FEED_TAB = "todo" as const;
const TODO_FILTER = "all" as const;

/** PROTOTYPE: simulated load for For you pods — replace with real API readiness */
const FEED_V2_DEFERRED_SECTIONS_MS = 450;

/**
 * Business feed — Agent Hub landing with task board; drills into Copilot chat on demand.
 * Uses the standard product shell sidebar and header like any other main nav page.
 */
export default function BusinessFeedV1() {
  const { mode, audience } = useNavigationPreferences();
  const isAccountantHomePreview = isAccountantGlobalV2Home({ mode, audience });
  const {
    chat,
    view,
    taskName,
    taskSections,
    sendPrompt,
    runCopilotAction,
    startAgentHubTask,
    toggleAgentHubTaskPin,
    closeChat,
    openOutstandingVatActionsChat,
    vatAskPriyaStatus,
  } = useAskSageCopilot();
  const [isDeferredSectionsLoading, setIsDeferredSectionsLoading] = useState(true);
  const [pinnedPodIds, setPinnedPodIds] = useState<ReadonlySet<string>>(() => new Set());
  const [snoozedPodReturnTimes, setSnoozedPodReturnTimes] = useState<ReadonlyMap<string, Date>>(
    () => new Map(),
  );
  /** For you area filter — all themes selected until the user toggles some off */
  const [hiddenForYouThemeIds, setHiddenForYouThemeIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const toggleForYouFilter = useCallback((themeId: string) => {
    setHiddenForYouThemeIds((previous) => {
      const next = new Set(previous);
      if (next.has(themeId)) {
        next.delete(themeId);
      } else {
        next.add(themeId);
      }
      return next;
    });
  }, []);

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

  const snoozedFeedTasks = useMemo(
    () =>
      filterAgentHubSectionsForFeedTab(
        taskSectionsWithoutV3Excluded,
        FEED_TAB,
        "snoozed",
      ).flatMap((section) => section.tasks),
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

  const sendComposerPrompt = useCallback(
    (prompt: string, metadata?: AgentHubComposerSendMetadata) => {
      if (metadata?.actionId) {
        runCopilotAction(metadata.actionId, prompt);
        return;
      }
      sendPrompt(prompt);
    },
    [runCopilotAction, sendPrompt],
  );

  const pageTitle = useMemo(() => {
    const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";
    return formatTimeOfDayGreeting(firstName);
  }, []);

  const dailyBriefingPod = useMemo(
    () => ({
      ...AGENT_HUB_PRIORITY_POD_V2_DAILY_BRIEFING,
      title: formatTimeOfDayBriefingPodTitle(),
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

  const dailyBriefingTask = useMemo(
    () => taskSections.flatMap((section) => section.tasks).find((task) => task.id === "task-1"),
    [taskSections],
  );

  const startDailyBriefingWorkflow = () => {
    if (dailyBriefingTask) {
      startAgentHubTask(dailyBriefingTask);
      return;
    }

    const pod = dailyBriefingPod;
    startAgentHubTask({
      id: pod.id ?? "v2-daily-briefing",
      title: pod.title,
      timestamp: formatClockTime(8, 15),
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
      title: formatBankReviewChatTitle(),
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
          actionsMenuPlacement="footer"
          showAddToCopilot
          pod={{ ...pod, showProgress: false, showEyebrow: false }}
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
      ...(shouldShowRosePriyaReplyHomeCard(vatAskPriyaStatus)
        ? [
            {
              pod: ROSE_HOME_POD_PRIYA_VAT_REPLY,
              onContinue: openOutstandingVatActionsChat,
            },
          ]
        : []),
      {
        pod: dailyBriefingPod,
        onContinue: startDailyBriefingWorkflow,
      },
      {
        pod: AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN,
        onContinue: startVatReturnWorkflow,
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
      dailyBriefingPod,
      openOutstandingVatActionsChat,
      payingSuppliersTask,
      sendPrompt,
      startAgentHubTask,
      vatAskPriyaStatus,
      vatReturnTask,
    ],
  );

  const forYouFilterOptions = AGENT_HUB_FEED_TASK_THEMES;

  const selectedForYouThemeIds = useMemo(() => {
    const selected = new Set<string>();
    for (const theme of forYouFilterOptions) {
      if (!hiddenForYouThemeIds.has(theme.id)) {
        selected.add(theme.id);
      }
    }
    return selected;
  }, [hiddenForYouThemeIds]);

  const filteredForYouTaskSections = useMemo(
    () =>
      forYouTaskSections
        .map((section) => ({
          ...section,
          tasks: section.tasks.filter((task) =>
            isAgentHubFeedItemVisibleForThemes(task.id, selectedForYouThemeIds),
          ),
        }))
        .filter((section) => section.tasks.length > 0),
    [forYouTaskSections, selectedForYouThemeIds],
  );

  const { pinnedFeedLead, snoozedFeedLead, forYouLead } = useMemo(() => {
    if (isDeferredSectionsLoading) {
      return {
        pinnedFeedLead: null,
        snoozedFeedLead: null,
        forYouLead: (
          <AgentHubFeedForYouSkeleton
            actionsMenuPlacement="footer"
            hideEyebrowPills
            includeSetupGuidePod={false}
          />
        ),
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
    const forYouEntries = priorityPods.filter(({ pod }) => {
      const podId = pod.id ?? pod.title;
      return (
        !snoozedPodReturnTimes.has(podId) &&
        !pinnedPodIds.has(podId) &&
        isAgentHubFeedItemVisibleForThemes(podId, selectedForYouThemeIds)
      );
    });

    const podList = (entries: typeof priorityPods) =>
      entries.length > 0 ? (
        <>{entries.map(({ pod, onContinue }) => renderPriorityPod(pod, onContinue))}</>
      ) : null;

    return {
      pinnedFeedLead: podList(pinnedEntries),
      snoozedFeedLead: podList(snoozedEntries),
      forYouLead: podList(forYouEntries),
    };
  }, [
    isDeferredSectionsLoading,
    pinnedPodIds,
    priorityPods,
    renderPriorityPod,
    selectedForYouThemeIds,
    snoozedPodReturnTimes,
  ]);

  const forYouEmptyMessage =
    !forYouLead && filteredForYouTaskSections.length === 0
      ? "No areas selected — use the filter to choose what to show."
      : undefined;

  if (isAccountantHomePreview) {
    return <div className="product-shell-page" aria-label="Home" />;
  }

  return (
    <div
      data-uifork-version="v1"
      className={`ask-sage ask-sage--feed-v1 ask-sage--feed-v3 ask-sage--feed-v4${
        showChatView && chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${showChatView && chat.isFullScreen ? " ask-sage--fullscreen" : ""}`}
    >
      <section
        className="ask-sage__workspace"
        aria-label={showChatView ? "Ask Sage Copilot chat" : "Feed"}
      >
        {showChatView ? (
          <Suspense fallback={<RouteFallback />}>
            <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
          </Suspense>
        ) : (
          <div className="ask-sage__hub ask-sage__hub--loaded">
            <AgentHubContent
              className="agent-hub-page agent-hub-page--feed-v3 agent-hub-page--feed-v4 ask-sage__agent-hub"
              title={pageTitle}
              showBusinessName={false}
              taskSections={filteredForYouTaskSections}
              hideSectionHeadings
              feedPinnedSectionTitle={AGENT_HUB_FEED_SECTION_PINNED}
              pinnedFeedLead={pinnedFeedLead}
              pinnedTasks={pinnedFeedTasks}
              feedSectionTitle={AGENT_HUB_FEED_SECTION_FOR_YOU}
              feedSectionActions={
                <AgentHubFeedTaskFilter
                  options={forYouFilterOptions}
                  selectedIds={selectedForYouThemeIds}
                  onToggle={toggleForYouFilter}
                />
              }
              feedEmptyMessage={forYouEmptyMessage}
              feedSnoozedSectionTitle={AGENT_HUB_FEED_SECTION_SNOOZED}
              snoozedFeedLead={snoozedFeedLead}
              snoozedTasks={snoozedFeedTasks}
              composerVariant="feed-v3"
              enableComposerContextPills
              composerPillsPlacement="cards"
              composerPlaceholder="Message Sage Copilot"
              typewriterPlaceholderExamples={AGENT_HUB_COMPOSER_PLACEHOLDER_EXAMPLES_V2}
              showMySkillsQuickAction
              feedLead={forYouLead}
              asideContent={<BusinessSnapshotPanel layoutVariant="feed-v1" />}
              onSendPrompt={sendComposerPrompt}
              onStartTask={startAgentHubTask}
              onToggleTaskPin={toggleAgentHubTaskPin}
            />
          </div>
        )}
      </section>
    </div>
  );
}
