import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import type { AgentHubComposerSendMetadata } from "../../components/agent-hub/AgentHubComposer";
import { AgentHubContent } from "../../components/agent-hub/AgentHubContent";
import { AgentHubFeedForYouSkeleton } from "../../components/agent-hub/AgentHubFeedV3Skeleton";
import { AgentHubFeedTaskFilter } from "../../components/agent-hub/AgentHubFeedTaskFilter";
import { AgentHubPriorityPod } from "../../components/agent-hub/AgentHubPriorityPod";
import AccountantHomeRail from "../../components/accountant-home/AccountantHomeRail";
import RouteFallback from "../../components/RouteFallback";
import {
  AGENT_HUB_FEED_SECTION_FOR_YOU,
  AGENT_HUB_FEED_SECTION_PINNED,
  AGENT_HUB_FEED_SECTION_SNOOZED,
} from "../../data/agentHubFeedTabsData";
import type { AgentHubPriorityPod as AgentHubPriorityPodData } from "../../data/agentHubPriorityPodData";
import {
  ACCOUNTANT_HOME_FEED_FILTER_OPTIONS,
  ACCOUNTANT_HOME_FEED_PANEL_ID,
  ACCOUNTANT_HOME_PRIORITY_PODS,
  isAccountantHomePodVisibleForAreas,
} from "../../data/accountantHomeFeedData";
import {
  ACCOUNTANT_HOME_POD_ROSE_VAT_ASK,
} from "../../data/vatAskPriyaHandoff";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { getProductShellUser } from "../../data/productShellNav";
import { formatTimeOfDayGreeting } from "../../utils/timeOfDayGreeting";
import { formatClockTime } from "../../utils/mockDates";
import "../../components/agent-hub/agent-hub.css";
import "../spend/ask-sage-copilot.css";

const AskSageChatView = lazy(() => import("../spend/AskSageChatView"));

/** PROTOTYPE: simulated load for For you pods — replace with real API readiness */
const FEED_DEFERRED_SECTIONS_MS = 450;

/**
 * Accountant Home feed — practice For you cards with Client summary rail.
 * Separate from the business-owner BusinessFeed (uifork v1/v2).
 */
export default function AccountantFeed() {
  const { mode, audience } = useNavigationPreferences();
  const {
    chat,
    view,
    taskName,
    sendPrompt,
    runCopilotAction,
    startAgentHubTask,
    toggleAgentHubTaskPin,
    closeChat,
    vatAskPriyaStatus,
    openOutstandingVatActionsChat,
  } = useAskSageCopilot();
  const [isDeferredSectionsLoading, setIsDeferredSectionsLoading] = useState(true);
  const [pinnedPodIds, setPinnedPodIds] = useState<ReadonlySet<string>>(() => new Set());
  const [snoozedPodReturnTimes, setSnoozedPodReturnTimes] = useState<ReadonlyMap<string, Date>>(
    () => new Map(),
  );
  /** For you area filter — all practice areas selected until the user toggles some off */
  const [hiddenAccountantHomeAreaIds, setHiddenAccountantHomeAreaIds] = useState<
    ReadonlySet<string>
  >(() => new Set());

  const toggleAccountantHomeAreaFilter = useCallback((areaId: string) => {
    setHiddenAccountantHomeAreaIds((previous) => {
      const next = new Set(previous);
      if (next.has(areaId)) {
        next.delete(areaId);
      } else {
        next.add(areaId);
      }
      return next;
    });
  }, []);

  const selectedAccountantHomeAreaIds = useMemo(() => {
    const selected = new Set<string>();
    for (const option of ACCOUNTANT_HOME_FEED_FILTER_OPTIONS) {
      if (!hiddenAccountantHomeAreaIds.has(option.id)) {
        selected.add(option.id);
      }
    }
    return selected;
  }, [hiddenAccountantHomeAreaIds]);

  const unsnoozePriorityPod = useCallback((podId: string) => {
    setSnoozedPodReturnTimes((previous) => {
      if (!previous.has(podId)) return previous;
      const next = new Map(previous);
      next.delete(podId);
      return next;
    });
  }, []);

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
      FEED_DEFERRED_SECTIONS_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, []);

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
    const firstName = getProductShellUser({ audience, mode }).name.split(" ")[0] ?? "there";
    return formatTimeOfDayGreeting(firstName);
  }, [audience, mode]);

  const startAccountantPodWorkflow = useCallback(
    (pod: AgentHubPriorityPodData) => {
      if (pod.id === ACCOUNTANT_HOME_POD_ROSE_VAT_ASK.id) {
        openOutstandingVatActionsChat();
        return;
      }
      startAgentHubTask({
        id: pod.id ?? pod.title,
        title: pod.title,
        timestamp: formatClockTime(9, 0),
        daysAgo: 0,
        lastMessage: pod.subtitle || pod.ctaPrompt,
        status: "attention",
        workflowPrompt: pod.ctaPrompt,
      });
    },
    [openOutstandingVatActionsChat, startAgentHubTask],
  );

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
      ...(vatAskPriyaStatus === "awaiting"
        ? [
            {
              pod: ACCOUNTANT_HOME_POD_ROSE_VAT_ASK,
              onContinue: () => startAccountantPodWorkflow(ACCOUNTANT_HOME_POD_ROSE_VAT_ASK),
            },
          ]
        : []),
      ...ACCOUNTANT_HOME_PRIORITY_PODS.map((pod) => ({
        pod,
        onContinue: () => startAccountantPodWorkflow(pod),
      })),
    ],
    [startAccountantPodWorkflow, vatAskPriyaStatus],
  );

  const { pinnedFeedLead, snoozedFeedLead, forYouLead } = useMemo(() => {
    if (isDeferredSectionsLoading) {
      return {
        pinnedFeedLead: null,
        snoozedFeedLead: null,
        forYouLead: (
          <AgentHubFeedForYouSkeleton actionsMenuPlacement="footer" hideEyebrowPills />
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
      const isActiveInForYou =
        !snoozedPodReturnTimes.has(podId) && !pinnedPodIds.has(podId);
      if (!isActiveInForYou) return false;
      return isAccountantHomePodVisibleForAreas(podId, selectedAccountantHomeAreaIds);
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
    selectedAccountantHomeAreaIds,
    pinnedPodIds,
    priorityPods,
    renderPriorityPod,
    snoozedPodReturnTimes,
  ]);

  const forYouEmptyMessage = !forYouLead
    ? selectedAccountantHomeAreaIds.size === 0
      ? "No areas selected — use the filter to choose what to show."
      : "Nothing to show in For you."
    : undefined;

  return (
    <div
      className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3 ask-sage--feed-v4${
        showChatView && chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${showChatView && chat.isFullScreen ? " ask-sage--fullscreen" : ""}`}
    >
      <section
        className="ask-sage__workspace"
        aria-label={showChatView ? "Ask Sage Copilot chat" : "Home"}
      >
        {showChatView ? (
          <Suspense fallback={<RouteFallback />}>
            <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
          </Suspense>
        ) : (
          <div className="ask-sage__hub ask-sage__hub--loaded">
            <AgentHubContent
              className="agent-hub-page agent-hub-page--feed-v3 agent-hub-page--feed-v4 agent-hub-page--accountant-home ask-sage__agent-hub"
              title={pageTitle}
              showBusinessName={false}
              taskSections={[]}
              hideSectionHeadings
              feedPinnedSectionTitle={AGENT_HUB_FEED_SECTION_PINNED}
              pinnedFeedLead={pinnedFeedLead}
              pinnedTasks={[]}
              feedSectionTitle={AGENT_HUB_FEED_SECTION_FOR_YOU}
              feedSectionActions={
                <AgentHubFeedTaskFilter
                  options={ACCOUNTANT_HOME_FEED_FILTER_OPTIONS}
                  selectedIds={selectedAccountantHomeAreaIds}
                  onToggle={toggleAccountantHomeAreaFilter}
                />
              }
              feedSectionPanelId={ACCOUNTANT_HOME_FEED_PANEL_ID}
              feedEmptyMessage={forYouEmptyMessage}
              feedSnoozedSectionTitle={AGENT_HUB_FEED_SECTION_SNOOZED}
              snoozedFeedLead={snoozedFeedLead}
              snoozedTasks={[]}
              composerVariant="feed-v3"
              enableComposerContextPills
              composerPillsPlacement="cards"
              composerPlaceholder="Message Sage Copilot"
              showMySkillsQuickAction
              feedLead={forYouLead}
              asideContent={<AccountantHomeRail onStartTask={startAgentHubTask} />}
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
