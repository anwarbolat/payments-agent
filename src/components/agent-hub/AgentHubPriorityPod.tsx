import { useId, useRef, useState, type ReactNode } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import ProgressTracker from "carbon-react/lib/components/progress-tracker";
import Typography from "carbon-react/lib/components/typography";
import {
  IconCircleCheckFilled,
  IconCircleDotted,
  IconDotsVertical,
  IconPin,
  IconPinnedOff,
  IconSparkles,
  IconTrash,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import {
  AGENT_HUB_PRIORITY_POD,
  type AgentHubPriorityPod as AgentHubPriorityPodData,
} from "../../data/agentHubPriorityPodData";
import {
  buildAgentHubSnoozeOptions,
  buildChosenDateSnoozeOption,
  formatAgentHubSnoozedUntil,
  type AgentHubSnoozeOption,
} from "../../data/agentHubSnoozeOptions";
import { AgentHubSnoozeDateDialog } from "./AgentHubSnoozeDateDialog";
import { createAgentHubSnoozeMenuItem } from "./AgentHubSnoozeMenuItem";
import { useAgentHubComposerContext } from "./agentHubComposerContext";

/** Room for main menu + Snooze submenu (~7 rows) before we open upward instead */
const MENU_SPACE_BELOW_PX = 360;

type AgentHubPriorityPodProps = {
  pod?: AgentHubPriorityPodData;
  /** When a feed section H2 sits above the pod, use h3 for the workflow title */
  titleAs?: "h2" | "h3";
  /** v3 For you — overflow menu (pin, snooze, delete) */
  showActionsMenu?: boolean;
  /**
   * Where the overflow control sits when the pod is active.
   * `footer` places it beside the CTA (v4). Snoozed pods always keep the corner control.
   */
  actionsMenuPlacement?: "corner" | "footer";
  /** v3 only — first overflow item that drops a context pill into the ask box */
  showAddToCopilot?: boolean;
  /** When set with onTogglePin, pin state is controlled by the feed (Pinned section). */
  pinned?: boolean;
  onTogglePin?: () => void;
  /** When set with onSnooze, snooze state is controlled by the feed (Snoozed section). */
  snoozedUntil?: Date | null;
  onSnooze?: (returnsAt: Date) => void;
  onUnsnooze?: () => void;
  /** PROTOTYPE: resumes the grouped workflow in Copilot */
  onContinue?: (prompt: string) => void;
  /** Optional chart or summary block between intro copy and the checklist */
  visual?: ReactNode;
};

/** Carbon types ActionPopoverItem children as `string`. Tabler icons match the
 * product shell / task tile menus; a fixed icon slot keeps labels column-aligned.
 */
function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="agent-hub-priority-pod__menu-item">
      <span className="agent-hub-priority-pod__menu-item-icon" aria-hidden>
        <ShellIcon icon={icon} size={16} />
      </span>
      <span className="agent-hub-priority-pod__menu-item-label">{label}</span>
    </span>
  ) as unknown as string;
}

function resolveMenuPlacement(trigger: HTMLElement | null): "top" | "bottom" {
  if (!trigger) return "bottom";
  const spaceBelow = window.innerHeight - trigger.getBoundingClientRect().bottom;
  return spaceBelow < MENU_SPACE_BELOW_PX ? "top" : "bottom";
}

/**
 * Grouped "do this next" workflow in a simple bordered pod above the Recommended feed.
 */
export function AgentHubPriorityPod({
  pod = AGENT_HUB_PRIORITY_POD,
  titleAs = "h2",
  showActionsMenu = false,
  actionsMenuPlacement = "corner",
  showAddToCopilot = false,
  pinned: pinnedProp,
  onTogglePin,
  snoozedUntil: snoozedUntilProp,
  onSnooze,
  onUnsnooze,
  onContinue,
  visual,
}: AgentHubPriorityPodProps) {
  const titleId = useId();
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPlacement, setMenuPlacement] = useState<"top" | "bottom">("bottom");
  const [localPinned, setLocalPinned] = useState(false);
  const [localSnoozedUntil, setLocalSnoozedUntil] = useState<Date | null>(null);
  const [isSnoozeDateDialogOpen, setIsSnoozeDateDialogOpen] = useState(false);
  const composerContext = useAgentHubComposerContext();
  const isControlledPin = onTogglePin !== undefined;
  const isPinned = isControlledPin ? Boolean(pinnedProp) : localPinned;
  const isControlledSnooze = onSnooze !== undefined;
  const snoozedUntil = isControlledSnooze ? snoozedUntilProp ?? null : localSnoozedUntil;

  const refreshMenuPlacement = () => {
    setMenuPlacement(resolveMenuPlacement(menuTriggerRef.current));
  };

  const applySnooze = (option: AgentHubSnoozeOption) => {
    if (isControlledSnooze) {
      onSnooze?.(option.returnsAt);
      return;
    }
    setLocalSnoozedUntil(option.returnsAt);
  };

  const clearSnooze = () => {
    if (isControlledSnooze) {
      onUnsnooze?.();
      return;
    }
    setLocalSnoozedUntil(null);
  };

  const handleAddToCopilot = () => {
    const pillId = `priority-pod-${pod.id ?? pod.title}`;
    composerContext?.addContextPill({ id: pillId, label: pod.title, subtitle: "Task" });
  };
  const showProgress = pod.showProgress !== false;
  const showTimeEstimate = pod.showTimeEstimate !== false;
  const showSteps = pod.showSteps !== false && pod.steps.length > 0;
  // Snoozed pods stay compact — subtitle, checklist, progress, and CTA return when unsnoozed
  const showWorkflowDetails = !snoozedUntil;
  const menuInFooter = showActionsMenu && actionsMenuPlacement === "footer" && showWorkflowDetails;
  const menuInCorner = showActionsMenu && !menuInFooter;
  const eyebrowPillLabel = pod.showEyebrow ? pod.eyebrow : undefined;
  const titleStatusPill = pod.titleStatusPill?.trim();
  const completedCount = pod.steps.filter((step) => step.completed).length;
  const totalCount = pod.steps.length;
  const percentComplete = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const menuSubject = pod.title;

  const actionsMenu = showActionsMenu ? (
    <div className="agent-hub-priority-pod__menu">
      <ActionPopover
        aria-label={`More actions for ${menuSubject}`}
        rightAlignMenu
        submenuPosition={menuInFooter ? "left" : "right"}
        placement={menuPlacement}
        onOpen={() => {
          refreshMenuPlacement();
          setIsMenuOpen(true);
        }}
        onClose={() => setIsMenuOpen(false)}
        renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
          const {
            "aria-expanded": ariaExpanded,
            "aria-haspopup": ariaHasPopup,
            ...restAria
          } = ariaAttributes;

          return (
            <button
              ref={menuTriggerRef}
              type="button"
              className="agent-hub-priority-pod__menu-button"
              tabIndex={tabIndex}
              data-element={dataElement}
              aria-haspopup={ariaHasPopup as "true"}
              aria-expanded={ariaExpanded === "true"}
              onPointerEnter={refreshMenuPlacement}
              onFocus={refreshMenuPlacement}
              {...restAria}
            >
              <ShellIcon icon={IconDotsVertical} size={20} />
            </button>
          );
        }}
      >
        {showAddToCopilot ? (
          <ActionPopoverItem onClick={handleAddToCopilot}>
            {menuItemLabel(IconSparkles, "Add to Copilot")}
          </ActionPopoverItem>
        ) : null}
        <ActionPopoverItem
          onClick={() => {
            if (isControlledPin) {
              onTogglePin?.();
              return;
            }
            setLocalPinned((pinned) => !pinned);
          }}
        >
          {menuItemLabel(isPinned ? IconPinnedOff : IconPin, isPinned ? "Unpin" : "Pin")}
        </ActionPopoverItem>
        {createAgentHubSnoozeMenuItem({
          options: buildAgentHubSnoozeOptions(),
          snoozed: Boolean(snoozedUntil),
          onSnooze: applySnooze,
          onChooseDate: () => setIsSnoozeDateDialogOpen(true),
          onUnsnooze: clearSnooze,
        })}
        <ActionPopoverItem onClick={() => undefined}>
          {menuItemLabel(IconTrash, "Delete")}
        </ActionPopoverItem>
      </ActionPopover>
    </div>
  ) : null;

  return (
    <section
      className={[
        "agent-hub-priority-pod",
        showActionsMenu ? "agent-hub-priority-pod--has-menu" : "",
        menuInFooter ? "agent-hub-priority-pod--menu-in-footer" : "",
        isMenuOpen ? "agent-hub-priority-pod--menu-open" : "",
        isPinned ? "agent-hub-priority-pod--pinned" : "",
        snoozedUntil ? "agent-hub-priority-pod--snoozed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-labelledby={titleId}
    >
      {menuInCorner ? (
        <div className="agent-hub-priority-pod__corner">
          {snoozedUntil ? (
            <Typography
              className="agent-hub-priority-pod__snoozed-until"
              variant="small"
              as="p"
              mb={0}
            >
              {formatAgentHubSnoozedUntil(snoozedUntil)}
            </Typography>
          ) : null}
          {actionsMenu}
        </div>
      ) : null}

      <div className="agent-hub-priority-pod__heading">
        <div className="agent-hub-priority-pod__title-row">
          <Typography
            id={titleId}
            className="agent-hub-priority-pod__title"
            variant={titleAs}
            as={titleAs}
            mb={0}
          >
            {pod.title}
          </Typography>
          {eyebrowPillLabel ? (
            <Pill
              data-role="agent-hub-priority-pill"
              pillRole="status"
              size="S"
              colorVariant="neutral"
            >
              {eyebrowPillLabel}
            </Pill>
          ) : null}
          {titleStatusPill ? (
            <span className="agent-hub-priority-pod__title-status-wrap">
              <Pill
                data-role="business-feed-copilot-agent-status"
                pillRole="status"
                size="S"
                colorVariant="neutral"
              >
                {titleStatusPill}
              </Pill>
            </span>
          ) : null}
        </div>
        {showWorkflowDetails ? (
          <>
            {pod.subtitle && (!pod.subtitleLines?.length || pod.showSubtitleWithLines) ? (
              <Typography className="agent-hub-priority-pod__subtitle" variant="small" as="p" mb={0}>
                {pod.subtitle}
              </Typography>
            ) : null}
            {pod.subtitleLines?.length ? (
              <ul className="agent-hub-priority-pod__subtitle-lines">
                {pod.subtitleLines.map((line) => (
                  <li
                    key={line.text}
                    className={`agent-hub-priority-pod__subtitle-line${
                      line.completed ? " agent-hub-priority-pod__subtitle-line--complete" : ""
                    }`}
                  >
                    <ShellIcon
                      icon={line.completed ? IconCircleCheckFilled : IconCircleDotted}
                      size={18}
                      className="agent-hub-priority-pod__subtitle-line-icon"
                    />
                    <span className="agent-hub-priority-pod__subtitle-line-label">{line.text}</span>
                    <span className="agent-hub-priority-pod__sr-only">
                      {line.completed ? "Completed" : "To do"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {pod.bulletItems?.length ? (
              <ul className="agent-hub-priority-pod__bullets">
                {pod.bulletItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {visual ? <div className="agent-hub-priority-pod__visual">{visual}</div> : null}
          </>
        ) : null}
      </div>

      {showWorkflowDetails && showSteps ? (
        <ul className="agent-hub-priority-pod__steps">
          {pod.steps.map((step) => (
            <li
              key={step.id}
              className={`agent-hub-priority-pod__step${
                step.completed ? " agent-hub-priority-pod__step--complete" : ""
              }`}
            >
              <ShellIcon
                icon={step.completed ? IconCircleCheckFilled : IconCircleDotted}
                size={18}
                className="agent-hub-priority-pod__step-icon"
              />
              <span className="agent-hub-priority-pod__step-label">{step.label}</span>
              <span className="agent-hub-priority-pod__sr-only">
                {step.completed ? "Completed" : "To do"}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {showWorkflowDetails && showProgress ? (
        <div className="agent-hub-priority-pod__progress">
          <ProgressTracker
            size="small"
            length="100%"
            progress={percentComplete}
            currentProgressLabel={`${completedCount} of ${totalCount} completed`}
            labelsPosition="top"
          />
        </div>
      ) : null}

      {showWorkflowDetails ? (
        <div className="agent-hub-priority-pod__footer">
          {showTimeEstimate ? (
            <Typography className="agent-hub-priority-pod__estimate" variant="small" as="p" mb={0}>
              Estimated time to complete: {pod.estimatedTimeLabel}
            </Typography>
          ) : null}
          <div className="agent-hub-priority-pod__footer-actions">
            <ButtonNext
              variantType="secondary"
              size="medium"
              onClick={() => onContinue?.(pod.ctaPrompt)}
            >
              {pod.ctaLabel}
            </ButtonNext>
            {menuInFooter ? actionsMenu : null}
          </div>
        </div>
      ) : null}

      {isSnoozeDateDialogOpen ? (
        <AgentHubSnoozeDateDialog
          subject={pod.title}
          onCancel={() => setIsSnoozeDateDialogOpen(false)}
          onConfirm={(date) => {
            applySnooze(buildChosenDateSnoozeOption(date));
            setIsSnoozeDateDialogOpen(false);
          }}
        />
      ) : null}
    </section>
  );
}
