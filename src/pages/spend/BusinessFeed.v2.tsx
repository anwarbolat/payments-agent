import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import { IconChevronRight, IconEye, IconEyeOff, IconLayoutGrid } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import type { AgentHubComposerSendMetadata } from "../../components/agent-hub/AgentHubComposer";
import { AgentHubComposer } from "../../components/agent-hub/AgentHubComposer";
import { AgentHubComposerProvider } from "../../components/agent-hub/agentHubComposerContext";
import { AgentHubFeedForYouSkeleton } from "../../components/agent-hub/AgentHubFeedV3Skeleton";
import BusinessSnapshotPanel from "../../components/business-snapshot/BusinessSnapshotPanel";
import FeedCustomizeAddMenu, {
  type FeedCustomizeAddOption,
} from "../../components/business-feed/FeedCustomizeAddMenu";
import FeedCustomizeChrome from "../../components/business-feed/FeedCustomizeChrome";
import BusinessFeedEmptyState from "../../components/business-feed/BusinessFeedEmptyState";
import BusinessFeedTaskList from "../../components/business-feed/BusinessFeedTaskList";
import RouteFallback from "../../components/RouteFallback";
import AiOrbBackdrop from "../../components/ui/AiOrbBackdrop";
import ShellIcon from "../../components/product-shell/ShellIcon";
import {
  BUSINESS_FEED_V2_PRIORITY_LOADING_ARIA,
  BUSINESS_FEED_V2_PRIORITY_RAIL_ARIA,
  BUSINESS_FEED_V2_PRIORITY_SECTION_LEAD,
  BUSINESS_FEED_V2_PRIORITY_SECTION_TITLE,
  BUSINESS_FEED_V2_VIEW_FEED_LABEL,
} from "../../data/businessFeedV2Layout";
import {
  BUSINESS_FEED_HOME_ACTIVITY_SUMMARY,
  BUSINESS_FEED_HOME_PRIORITY_TASK,
  BUSINESS_FEED_OVERVIEW_TASKS,
  type BusinessFeedOverviewTask,
} from "../../data/businessFeedOverviewTasks";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { isAccountantGlobalV2Home } from "../../data/globalNavigation";
import { PRODUCT_SHELL_ROUTES, PRODUCT_SHELL_USER } from "../../data/productShellNav";
import { AGENT_HUB_COMPOSER_PLACEHOLDER_EXAMPLES_V2 } from "../../data/agentHubComposerPlaceholderExamples";
import {
  BUSINESS_FEED_V2_SECTIONS,
  type BusinessFeedV2SectionId,
} from "../../data/businessFeedV2Layout";
import { BUSINESS_SNAPSHOT_SECTIONS, type BusinessSnapshotSectionId } from "../../data/businessSnapshotSections";
import { useBusinessFeedV2Layout } from "../../hooks/useBusinessFeedV2Layout";
import { useBusinessSnapshotLayout } from "../../hooks/useBusinessSnapshotLayout";
import { BUSINESS_FEED_NAV_LABEL_V2 } from "../../data/businessFeedNavLabel";
import { findWorkflowForMessage } from "../../components/copilot-sidebar/workflows";
import { formatClockTime } from "../../utils/mockDates";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";
import "./business-feed-v2-layout.css";

const AskSageChatView = lazy(() => import("./AskSageChatView"));

const FEED_V2_DEFERRED_SECTIONS_MS = 450;
const FEED_SECTION_DRAG_GROUP = "feed-section";

/**
 * Business feed — Agent Hub landing with task board; drills into Copilot chat on demand.
 * Uses the standard product shell sidebar and header like any other main nav page.
 */
export default function BusinessFeedV2() {
  const navigate = useNavigate();
  const { mode, audience } = useNavigationPreferences();
  const isAccountantHomePreview = isAccountantGlobalV2Home({ mode, audience });
  const {
    chat,
    view,
    taskName,
    sendPrompt,
    runCopilotAction,
    startAgentHubTask,
    closeChat,
    dismissChatIfOpen,
    copilotPresentation,
    setCopilotPresentation,
  } = useAskSageCopilot();
  const [isDeferredSectionsLoading, setIsDeferredSectionsLoading] = useState(true);
  const [isHomePriorityTaskDismissed, setIsHomePriorityTaskDismissed] = useState(false);
  const [dismissedTaskIds, setDismissedTaskIds] = useState<ReadonlySet<string>>(() => new Set());
  const [hideMoneyValues, setHideMoneyValues] = useState(false);
  const [customizeMode, setCustomizeMode] = useState(false);
  const [feedDraggingId, setFeedDraggingId] = useState<BusinessFeedV2SectionId | null>(null);
  const [feedDragOverId, setFeedDragOverId] = useState<BusinessFeedV2SectionId | null>(null);
  const feedLayout = useBusinessFeedV2Layout();
  const snapshotLayout = useBusinessSnapshotLayout();

  const togglePrivacyMode = useCallback(() => {
    setHideMoneyValues((previous) => !previous);
  }, []);

  useEffect(() => {
    if (!customizeMode) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setCustomizeMode(false);
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [customizeMode]);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setIsDeferredSectionsLoading(false),
      FEED_V2_DEFERRED_SECTIONS_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, []);

  const sendComposerPrompt = useCallback(
    (prompt: string, metadata?: AgentHubComposerSendMetadata) => {
      // Daily briefing stays on the feed: open the briefing over the page and
      // dock Copilot on the right (same shape as Split + chat).
      if (findWorkflowForMessage(prompt)?.id === "daily-health-brief") {
        const now = new Date();
        setCopilotPresentation("docked");
        startAgentHubTask({
          id: `composer-daily-briefing-${now.getTime()}`,
          title: "Daily briefing",
          timestamp: formatClockTime(now.getHours(), now.getMinutes()),
          daysAgo: 0,
          lastMessage: prompt,
          status: "attention",
          workflowPrompt: prompt,
          seededWorkflowId: "daily-health-brief",
        });
        return;
      }

      // Other composer prompts still open full-screen Copilot chat.
      setCopilotPresentation("fullscreen");
      if (metadata?.actionId) {
        runCopilotAction(metadata.actionId, prompt);
        return;
      }
      sendPrompt(prompt);
    },
    [runCopilotAction, sendPrompt, setCopilotPresentation, startAgentHubTask],
  );

  const pageTitle = useMemo(() => {
    const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";
    return `What can I help with, ${firstName}?`;
  }, []);

  // Composer submit fills the page; Ask Copilot docks beside the feed instead.
  const showChatView = view === "chat" && copilotPresentation === "fullscreen";
  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;

  const visibleOverviewTasks = useMemo(() => {
    if (!isHomePriorityTaskDismissed) return [BUSINESS_FEED_HOME_PRIORITY_TASK];
    return BUSINESS_FEED_OVERVIEW_TASKS.filter((task) => !dismissedTaskIds.has(task.id));
  }, [dismissedTaskIds, isHomePriorityTaskDismissed]);

  const handleTaskDetails = useCallback(
    (task: BusinessFeedOverviewTask) => {
      if (task.detailsPath) navigate(task.detailsPath);
    },
    [navigate],
  );

  const handleTaskPrimaryAction = useCallback(
    (task: BusinessFeedOverviewTask) => {
      dismissChatIfOpen();
      startAgentHubTask({
        id: task.id,
        title: task.title,
        timestamp: "9:00 am",
        daysAgo: 0,
        lastMessage: `${task.summaryBeforeEmphasis}${task.summaryEmphasis}${task.summaryAfterEmphasis}`,
        status: "attention",
        workflowPrompt: task.workflowPrompt,
        seededWorkflowId: task.seededWorkflowId,
      });
    },
    [dismissChatIfOpen, startAgentHubTask],
  );

  const handleTaskDismiss = useCallback((task: BusinessFeedOverviewTask) => {
    if (task.id === BUSINESS_FEED_HOME_PRIORITY_TASK.id) {
      setIsHomePriorityTaskDismissed(true);
      return;
    }
    setDismissedTaskIds((previous) => new Set(previous).add(task.id));
  }, []);

  const handleFeedDragEnd = useCallback(() => {
    setFeedDraggingId(null);
    setFeedDragOverId(null);
  }, []);

  const handleFeedDrop = useCallback(
    (toId: BusinessFeedV2SectionId) => {
      if (!feedDraggingId || feedDraggingId === toId) {
        handleFeedDragEnd();
        return;
      }
      feedLayout.reorderSections(feedDraggingId, toId);
      handleFeedDragEnd();
    },
    [feedDraggingId, feedLayout, handleFeedDragEnd],
  );

  const hiddenAddOptions = useMemo((): FeedCustomizeAddOption[] => {
    const options: FeedCustomizeAddOption[] = [];

    for (const section of BUSINESS_FEED_V2_SECTIONS) {
      if (!feedLayout.visibility[section.id]) {
        options.push({
          id: `feed:${section.id}`,
          label: section.label,
          groupLabel: "Feed sections",
        });
      }
    }

    for (const section of BUSINESS_SNAPSHOT_SECTIONS) {
      if (!snapshotLayout.visibility[section.id]) {
        options.push({
          id: `snapshot:${section.id}`,
          label: section.label,
          groupLabel: "Business snapshot",
        });
      }
    }

    return options;
  }, [feedLayout.visibility, snapshotLayout.visibility]);

  const handleRestoreWidget = useCallback(
    (compoundId: string) => {
      if (compoundId.startsWith("feed:")) {
        const sectionId = compoundId.replace("feed:", "") as BusinessFeedV2SectionId;
        feedLayout.setSectionVisible(sectionId, true);
        return;
      }

      if (compoundId.startsWith("snapshot:")) {
        const sectionId = compoundId.replace("snapshot:", "") as BusinessSnapshotSectionId;
        snapshotLayout.setSectionVisible(sectionId, true);
      }
    },
    [feedLayout, snapshotLayout],
  );

  const visibleFeedSections = useMemo(
    () => feedLayout.order.filter((sectionId) => feedLayout.visibility[sectionId]),
    [feedLayout.order, feedLayout.visibility],
  );

  const feedSectionLabel = useCallback((sectionId: BusinessFeedV2SectionId) => {
    return BUSINESS_FEED_V2_SECTIONS.find((section) => section.id === sectionId)?.label ?? sectionId;
  }, []);

  const renderCopilotSection = () => (
    <div className="business-feed-v2-layout__copilot-stack">
      <div className="business-feed-v2-layout__zone business-feed-v2-layout__zone--hero">
        <Box className="agent-hub-page__hero">
          <Box className="agent-hub-page__intro">
            <div className="agent-hub-page__title-block">
              <Typography variant="h1" as="h1">
                {pageTitle}
              </Typography>
            </div>
          </Box>
        </Box>
      </div>

      <div className="business-feed-v2-layout__zone business-feed-v2-layout__zone--composer">
        <div className="business-feed-v2-layout__composer">
          <AgentHubComposer
            onSend={sendComposerPrompt}
            variant="feed-v3"
            composerPillsPlacement="cards"
            placeholder="Message Sage Copilot"
            typewriterPlaceholderExamples={
              customizeMode ? undefined : AGENT_HUB_COMPOSER_PLACEHOLDER_EXAMPLES_V2
            }
            showQuickActions
          />
        </div>
      </div>
    </div>
  );

  const renderForYouSection = () => (
    <section
      className="business-feed-v2-layout__zone business-feed-v2-layout__zone--for-you"
      aria-labelledby="business-feed-v2-for-you-title"
      aria-describedby="business-feed-v2-for-you-lead"
    >
      <header className="agent-hub-feed-section__header agent-hub-feed-section__header--with-actions business-feed-v2-layout__section-header">
        <div className="business-feed-v2-layout__section-heading">
          <Typography
            id="business-feed-v2-for-you-title"
            className="agent-hub-feed-section__title"
            variant="h2"
            as="h2"
            mb={0}
          >
            {BUSINESS_FEED_V2_PRIORITY_SECTION_TITLE}
          </Typography>
          <Typography
            id="business-feed-v2-for-you-lead"
            className="business-feed-v2-layout__section-lead"
            variant="small"
            as="p"
            mb={0}
            color="blackOpacity65"
          >
            {BUSINESS_FEED_V2_PRIORITY_SECTION_LEAD}
          </Typography>
        </div>
        <div className="agent-hub-feed-section__actions">
          <ButtonNext
            variantType="subtle"
            size="small"
            onClick={() => navigate(PRODUCT_SHELL_ROUTES.businessFeedFull)}
          >
            {BUSINESS_FEED_V2_VIEW_FEED_LABEL}
            <ShellIcon icon={IconChevronRight} size={16} aria-hidden />
          </ButtonNext>
        </div>
      </header>

      <div className="business-feed-v2-layout__for-you-content">
        {isDeferredSectionsLoading ? (
          <div className="business-feed-v2-layout__rail" aria-busy="true">
            <AgentHubFeedForYouSkeleton
              actionsMenuPlacement="footer"
              hideEyebrowPills
              loadingAriaLabel={BUSINESS_FEED_V2_PRIORITY_LOADING_ARIA}
            />
          </div>
        ) : visibleOverviewTasks.length > 0 ? (
          <div aria-label={BUSINESS_FEED_V2_PRIORITY_RAIL_ARIA}>
            <BusinessFeedTaskList
              tasks={visibleOverviewTasks}
              onDetails={handleTaskDetails}
              onPrimaryAction={handleTaskPrimaryAction}
              onDismiss={handleTaskDismiss}
            />
          </div>
        ) : (
          <BusinessFeedEmptyState />
        )}

        {!isDeferredSectionsLoading ? (
          <section
            className="business-feed-v2-layout__activity-summary"
            aria-label="Completed Sage activity summary"
          >
            <Typography
              className="business-feed-v2-layout__activity-summary-title"
              variant="p"
              as="p"
              mb={0}
            >
              {BUSINESS_FEED_HOME_ACTIVITY_SUMMARY.title}
            </Typography>
            <Typography
              className="business-feed-v2-layout__activity-summary-description"
              variant="p"
              as="p"
              mb={0}
            >
              {BUSINESS_FEED_HOME_ACTIVITY_SUMMARY.description}
            </Typography>
            <ButtonNext
              variantType="subtle"
              size="small"
              onClick={() => navigate(`${PRODUCT_SHELL_ROUTES.businessFeedFull}?view=activity`)}
            >
              {BUSINESS_FEED_HOME_ACTIVITY_SUMMARY.actionLabel}
              <ShellIcon icon={IconChevronRight} size={16} aria-hidden />
            </ButtonNext>
          </section>
        ) : null}
      </div>
    </section>
  );

  const renderSnapshotSection = () => (
    <section
      className="business-feed-v2-layout__zone business-feed-v2-layout__zone--snapshot business-feed-v2-layout__snapshot"
      aria-label="Business snapshot"
    >
      <BusinessSnapshotPanel
        hideMoneyValues={hideMoneyValues}
        layoutVariant="feed-v2"
        customizeMode={customizeMode}
      />
    </section>
  );

  const feedSectionContent: Record<BusinessFeedV2SectionId, () => ReactElement> = {
    copilot: renderCopilotSection,
    "for-you": renderForYouSection,
    snapshot: renderSnapshotSection,
  };

  if (isAccountantHomePreview) {
    return <div className="product-shell-page" aria-label="Home" />;
  }

  return (
    <div
      data-uifork-version="v2"
      className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3 ask-sage--feed-v4 ask-sage--feed-v2-rail${
        showChatView && chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${showChatView ? " ask-sage--fullscreen" : ""}`}
    >
      <section
        className="ask-sage__workspace"
        aria-label={showChatView ? "Sage Copilot chat" : BUSINESS_FEED_NAV_LABEL_V2}
      >
        {showChatView ? (
          <Suspense fallback={<RouteFallback />}>
            <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
          </Suspense>
        ) : (
          <div className="ask-sage__hub ask-sage__hub--loaded">
            <AgentHubComposerProvider>
              <AiOrbBackdrop
                showConstellationGrid
                constellationGridClassName="constellation-grid--feed-v2-hero"
                constellationGridVisibility="strong"
                motionProfile="organic"
                className={[
                  "agent-hub-page",
                  "agent-hub-page--feed-v3",
                  "agent-hub-page--feed-v4",
                  "business-feed-v2-layout",
                  "business-feed-v2-layout__canvas",
                  "ask-sage__agent-hub",
                  hideMoneyValues ? "business-feed-v2-layout__canvas--privacy-on" : "",
                  customizeMode ? "business-feed-v2-layout__canvas--customize" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="business-feed-v2-layout__content">
                <div className="business-feed-v2-layout__canvas-controls">
                  <ButtonNext
                    variantType="subtle"
                    size="medium"
                    onClick={togglePrivacyMode}
                    aria-pressed={hideMoneyValues}
                    aria-label={
                      hideMoneyValues ? "Show monetary values" : "Hide monetary values"
                    }
                  >
                    <ShellIcon icon={hideMoneyValues ? IconEyeOff : IconEye} />
                    Privacy
                  </ButtonNext>

                  {customizeMode ? (
                    <>
                      <FeedCustomizeAddMenu
                        options={hiddenAddOptions}
                        onAdd={handleRestoreWidget}
                      />
                      <ButtonNext
                        variantType="subtle"
                        size="medium"
                        onClick={() => setCustomizeMode(false)}
                      >
                        Done
                      </ButtonNext>
                    </>
                  ) : (
                    <ButtonNext
                      variantType="subtle"
                      size="medium"
                      onClick={() => setCustomizeMode(true)}
                      aria-pressed={false}
                    >
                      <ShellIcon icon={IconLayoutGrid} size={16} />
                      Customise
                    </ButtonNext>
                  )}
                </div>

                {visibleFeedSections.map((sectionId) => (
                  <FeedCustomizeChrome
                    key={sectionId}
                    active={customizeMode}
                    label={feedSectionLabel(sectionId)}
                    itemId={sectionId}
                    dragGroup={FEED_SECTION_DRAG_GROUP}
                    draggingId={feedDraggingId}
                    dragOverId={feedDragOverId}
                    onDragStart={(itemId) => setFeedDraggingId(itemId as BusinessFeedV2SectionId)}
                    onDragOver={(itemId) => setFeedDragOverId(itemId as BusinessFeedV2SectionId)}
                    onDragLeave={() => setFeedDragOverId(null)}
                    onDrop={() => handleFeedDrop(sectionId)}
                    onDragEnd={handleFeedDragEnd}
                    onRemove={() => feedLayout.setSectionVisible(sectionId, false)}
                    canRemove={feedLayout.visibleCount > 1}
                    className="business-feed-v2-layout__customize-section"
                  >
                    {feedSectionContent[sectionId]()}
                  </FeedCustomizeChrome>
                ))}
                </div>
              </AiOrbBackdrop>
            </AgentHubComposerProvider>
          </div>
        )}
      </section>
    </div>
  );
}
