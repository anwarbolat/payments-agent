import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import type { AgentHubFeedTabId } from "../../data/agentHubFeedTabsData";
import type { AgentHubTask, AgentHubTaskSection } from "../../data/agentHubData";
import { PRODUCT_SHELL_BUSINESS_FEED, PRODUCT_SHELL_ORG } from "../../data/productShellNav";
import {
  AgentHubComposer,
  type AgentHubComposerSendMetadata,
} from "./AgentHubComposer";
import { AgentHubComposerProvider } from "./agentHubComposerContext";
import { AgentHubFeedStickyChrome } from "./AgentHubFeedStickyChrome";
import { AgentHubTaskTile } from "./AgentHubTaskTile";
import "./agent-hub.css";

type AgentHubContentProps = {
  onSendPrompt: (
    prompt: string,
    metadata?: AgentHubComposerSendMetadata,
  ) => void;
  onStartTask: (task: AgentHubTask) => void;
  onToggleTaskPin?: (taskId: string) => void;
  taskSections: AgentHubTaskSection[];
  title?: string;
  businessName?: string;
  /** Controls the organisation-name eyebrow above the page heading. */
  showBusinessName?: boolean;
  className?: string;
  /** v2: tab strip rendered between composer and task list */
  feedTabBar?: ReactNode;
  /** v2: drives layout tweaks (e.g. section headings on Activity vs continuous To do) */
  feedTab?: AgentHubFeedTabId;
  /** Shown when the active feed tab has no tasks */
  feedEmptyMessage?: string;
  /** v2: hide Today / Yesterday / … section titles; sections stay labelled for screen readers */
  hideSectionHeadings?: boolean;
  /** v2: content pinned above the feed list, e.g. today's priorities workflow */
  feedLead?: ReactNode;
  /** v3: H2 above feedLead + task list (e.g. "For you") */
  feedSectionTitle?: string;
  /** Trailing control in the For you header row (e.g. task filter) */
  feedSectionActions?: ReactNode;
  /** Content switcher under the For you heading (e.g. accountant practice tabs) */
  feedSectionTabs?: ReactNode;
  /** Panel id for feedSectionTabs aria-controls */
  feedSectionPanelId?: string;
  /** v2/v3: optional Pinned block above feedSectionTitle — omitted when nothing is pinned */
  feedPinnedSectionTitle?: string;
  pinnedFeedLead?: ReactNode;
  pinnedTasks?: AgentHubTask[];
  /** v3: optional Snoozed block below For you — omitted when nothing is snoozed */
  feedSnoozedSectionTitle?: string;
  snoozedFeedLead?: ReactNode;
  snoozedTasks?: AgentHubTask[];
  /** v3: two-line Copilot ask box without a separate bottom action row */
  composerVariant?: "default" | "feed-v3" | "feed-v4";
  /** v3 only — priority pods can drop removable context pills into the ask box */
  enableComposerContextPills?: boolean;
  /** How context items render in the ask box when enabled (v3 pills, v4 cards) */
  composerPillsPlacement?: "inline" | "cards";
  /** Ask-box placeholder copy */
  composerPlaceholder?: string;
  /**
   * Cycles “Ask Copilot to …” example suffixes in the placeholder while idle.
   * Same ticker used on Business feed v2.
   */
  typewriterPlaceholderExamples?: readonly string[];
  /** Business feed v2 — show “My workflows” before category quick actions */
  showMySkillsQuickAction?: boolean;
  /** Optional version-specific icon for the My workflows quick action. */
  /** v3: right column aligned with page header (Latest activity) */
  asideContent?: ReactNode;
};

export function AgentHubContent({
  onSendPrompt,
  onStartTask,
  onToggleTaskPin,
  taskSections,
  title = PRODUCT_SHELL_BUSINESS_FEED.label,
  businessName = PRODUCT_SHELL_ORG.name,
  showBusinessName = true,
  className = "agent-hub-page",
  feedTabBar,
  feedTab,
  feedEmptyMessage,
  hideSectionHeadings = false,
  feedLead,
  feedSectionTitle,
  feedSectionActions,
  feedSectionTabs,
  feedSectionPanelId,
  feedPinnedSectionTitle,
  pinnedFeedLead,
  pinnedTasks = [],
  feedSnoozedSectionTitle,
  snoozedFeedLead,
  snoozedTasks = [],
  composerVariant = "default",
  enableComposerContextPills = false,
  composerPillsPlacement = "inline",
  composerPlaceholder,
  typewriterPlaceholderExamples,
  showMySkillsQuickAction = false,
  asideContent,
}: AgentHubContentProps) {
  const feedTabAttr = feedTab ? { "data-feed-tab": feedTab } : {};
  const showPinnedSection =
    Boolean(pinnedFeedLead) || pinnedTasks.length > 0;
  const pinnedSectionTitle = feedPinnedSectionTitle ?? "Pinned";
  const showSnoozedSection =
    Boolean(snoozedFeedLead) || snoozedTasks.length > 0;
  const snoozedSectionTitle = feedSnoozedSectionTitle ?? "Snoozed";
  const showFeedSectionHeader = Boolean(feedSectionTitle || feedSectionActions);

  const taskTileList = (tasks: AgentHubTask[]) =>
    tasks.map((task) => (
      <AgentHubTaskTile
        key={task.id}
        task={task}
        onStartTask={onStartTask}
        onTogglePin={onToggleTaskPin}
      />
    ));

  const hero = (
    <Box className="agent-hub-page__hero">
      <Box className="agent-hub-page__intro">
        <div className="agent-hub-page__title-block">
          {showBusinessName ? (
            <Typography
              variant="small"
              as="p"
              className="agent-hub-page__business-name"
              mb={0}
            >
              {businessName}
            </Typography>
          ) : null}
          <Typography variant="h1" as="h1">
            {title}
          </Typography>
        </div>
      </Box>
    </Box>
  );

  const workspace = (
    <div className="agent-hub-workspace">
      {feedTabBar ? (
        <AgentHubFeedStickyChrome>
          <AgentHubComposer
            onSend={onSendPrompt}
            variant={composerVariant}
            composerPillsPlacement={composerPillsPlacement}
            placeholder={composerPlaceholder}
            typewriterPlaceholderExamples={typewriterPlaceholderExamples}
            showMySkillsQuickAction={showMySkillsQuickAction}
          />
          {feedTabBar}
        </AgentHubFeedStickyChrome>
      ) : (
        <AgentHubComposer
          onSend={onSendPrompt}
          variant={composerVariant}
          composerPillsPlacement={composerPillsPlacement}
          placeholder={composerPlaceholder}
          typewriterPlaceholderExamples={typewriterPlaceholderExamples}
          showMySkillsQuickAction={showMySkillsQuickAction}
        />
      )}
      <div
        className={`agent-hub-work-column${
          feedTabBar ? " agent-hub-work-column--tabbed" : ""
        }`}
        role={feedTab ? "tabpanel" : undefined}
        aria-labelledby={
          feedTab
            ? `agent-hub-feed-tab-${feedTab}`
            : showFeedSectionHeader
              ? "agent-hub-feed-section-title"
              : undefined
        }
      >
        {showPinnedSection ? (
          <>
            <header className="agent-hub-feed-section__header">
              <Typography
                id="agent-hub-feed-pinned-section-title"
                className="agent-hub-feed-section__title"
                variant="h2"
                as="h2"
                mb={0}
              >
                {pinnedSectionTitle}
              </Typography>
            </header>
            <div
              className="agent-hub-feed-pinned"
              role="group"
              aria-labelledby="agent-hub-feed-pinned-section-title"
            >
              {pinnedFeedLead}
              {pinnedTasks.length > 0 ? (
                <div className="agent-hub-task-section__list agent-hub-feed-pinned__tasks">
                  {taskTileList(pinnedTasks)}
                </div>
              ) : null}
            </div>
          </>
        ) : null}
        {showFeedSectionHeader ? (
          <header className="agent-hub-feed-section__header agent-hub-feed-section__header--with-actions">
            {feedSectionTitle ? (
              <Typography
                id="agent-hub-feed-section-title"
                className="agent-hub-feed-section__title"
                variant="h2"
                as="h2"
                mb={0}
              >
                {feedSectionTitle}
              </Typography>
            ) : (
              <span id="agent-hub-feed-section-title" className="agent-hub-feed-section__sr-title">
                For you
              </span>
            )}
            {feedSectionActions ? (
              <div className="agent-hub-feed-section__actions">{feedSectionActions}</div>
            ) : null}
          </header>
        ) : null}
        {feedSectionTabs ? (
          <div className="agent-hub-feed-section__tabs">{feedSectionTabs}</div>
        ) : null}
        <div id={feedSectionPanelId} className="agent-hub-feed-section__panel">
          {feedLead}
          <div
            className="agent-hub-tasks"
            {...(showFeedSectionHeader
              ? { role: "group", "aria-labelledby": "agent-hub-feed-section-title" }
              : {})}
          >
          {taskSections.length === 0 && feedEmptyMessage ? (
            <Typography
              variant="p"
              as="p"
              className="agent-hub-feed-empty"
              mb={0}
              color="blackOpacity65"
            >
              {feedEmptyMessage}
            </Typography>
          ) : null}
          {taskSections.map((section) => (
            <section
              key={section.id}
              className={`agent-hub-task-section agent-hub-task-section--${section.id}`}
              aria-labelledby={
                hideSectionHeadings ? undefined : `agent-hub-section-${section.id}`
              }
              aria-label={hideSectionHeadings ? section.title : undefined}
            >
              {hideSectionHeadings ? null : (
                <header className="agent-hub-task-section__header">
                  <div className="agent-hub-task-section__heading">
                    <div className="agent-hub-task-section__title-line">
                      <Typography
                        id={`agent-hub-section-${section.id}`}
                        className="agent-hub-task-section__title"
                        variant="strong"
                        as="h2"
                        mb={0}
                      >
                        {section.title}
                      </Typography>
                    </div>
                  </div>
                </header>
              )}
              <div className="agent-hub-task-section__body">
                <div className="agent-hub-task-section__list">
                  {taskTileList(section.tasks)}
                </div>
                {section.viewAllLabel ? (
                  <div className="agent-hub-task-section__footer">
                    <Link
                      to={section.viewAllPath ?? "#"}
                      className="agent-hub-task-section__view-all"
                    >
                      {section.viewAllLabel}
                    </Link>
                  </div>
                ) : null}
              </div>
            </section>
          ))}
          </div>
        </div>
        {showSnoozedSection ? (
          <>
            <header className="agent-hub-feed-section__header">
              <Typography
                id="agent-hub-feed-snoozed-section-title"
                className="agent-hub-feed-section__title"
                variant="h2"
                as="h2"
                mb={0}
              >
                {snoozedSectionTitle}
              </Typography>
            </header>
            <div
              className="agent-hub-feed-snoozed"
              role="group"
              aria-labelledby="agent-hub-feed-snoozed-section-title"
            >
              {snoozedFeedLead}
              {snoozedTasks.length > 0 ? (
                <div className="agent-hub-task-section__list agent-hub-feed-snoozed__tasks">
                  {taskTileList(snoozedTasks)}
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );

  const page = (
    <Box className={className} {...feedTabAttr}>
      {asideContent ? (
        <div className="agent-hub-page__columns">
          <div className="agent-hub-page__primary">
            {hero}
            {workspace}
          </div>
          <aside className="agent-hub-page__aside">{asideContent}</aside>
        </div>
      ) : (
        <>
          {hero}
          {workspace}
        </>
      )}
    </Box>
  );

  // Provider only on v3 — v2 must not pick up Add to Copilot / context pills
  if (enableComposerContextPills) {
    return <AgentHubComposerProvider>{page}</AgentHubComposerProvider>;
  }

  return page;
}
