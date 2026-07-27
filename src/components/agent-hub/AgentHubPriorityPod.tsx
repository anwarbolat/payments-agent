import { useId, useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Icon from "carbon-react/lib/components/icon";
import Pill from "carbon-react/lib/components/pill";
import ProgressTracker from "carbon-react/lib/components/progress-tracker";
import Typography from "carbon-react/lib/components/typography";
import {
  IconCircle,
  IconCircleCheckFilled,
  IconClock,
  IconPin,
  IconPinnedOff,
  IconTrash,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import {
  AGENT_HUB_PRIORITY_POD,
  type AgentHubPriorityPod as AgentHubPriorityPodData,
} from "../../data/agentHubPriorityPodData";

type AgentHubPriorityPodProps = {
  pod?: AgentHubPriorityPodData;
  /** When a feed section H2 sits above the pod, use h3 for the workflow title */
  titleAs?: "h2" | "h3";
  /** v3 For you — overflow menu (pin, remind, delete) */
  showActionsMenu?: boolean;
  /** PROTOTYPE: resumes the grouped workflow in Copilot */
  onContinue?: (prompt: string) => void;
};

function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="agent-hub-priority-pod__menu-item">
      <ShellIcon icon={icon} size={16} />
      {label}
    </span>
  ) as unknown as string;
}

/** PROTOTYPE: eyebrow pill (e.g. "Today's priorities") — hidden temporarily; set true to restore */
const SHOW_PRIORITY_EYEBROW_PILL = false;

/**
 * Grouped "do this next" workflow in a simple bordered pod above the Recommended feed.
 */
export function AgentHubPriorityPod({
  pod = AGENT_HUB_PRIORITY_POD,
  titleAs = "h2",
  showActionsMenu = false,
  onContinue,
}: AgentHubPriorityPodProps) {
  const titleId = useId();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const showProgress = pod.showProgress !== false;
  const showTimeEstimate = pod.showTimeEstimate !== false;
  const completedCount = pod.steps.filter((step) => step.completed).length;
  const totalCount = pod.steps.length;
  const percentComplete = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const menuSubject = pod.title;

  return (
    <section
      className={[
        "agent-hub-priority-pod",
        showActionsMenu ? " agent-hub-priority-pod--has-menu" : "",
        isMenuOpen ? " agent-hub-priority-pod--menu-open" : "",
        isPinned ? " agent-hub-priority-pod--pinned" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-labelledby={titleId}
    >
      {showActionsMenu ? (
        <div className="agent-hub-priority-pod__menu agent-hub-priority-pod__menu--corner">
          <ActionPopover
            aria-label={`More actions for ${menuSubject}`}
            rightAlignMenu
            onOpen={() => setIsMenuOpen(true)}
            onClose={() => setIsMenuOpen(false)}
            renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
              const {
                "aria-expanded": ariaExpanded,
                "aria-haspopup": ariaHasPopup,
                ...restAria
              } = ariaAttributes;

              return (
                <button
                  type="button"
                  className="agent-hub-priority-pod__menu-button"
                  tabIndex={tabIndex}
                  data-element={dataElement}
                  aria-haspopup={ariaHasPopup as "true"}
                  aria-expanded={ariaExpanded === "true"}
                  {...restAria}
                >
                  <Icon type="ellipsis_vertical" />
                </button>
              );
            }}
          >
            <ActionPopoverItem onClick={() => setIsPinned((pinned) => !pinned)}>
              {menuItemLabel(isPinned ? IconPinnedOff : IconPin, isPinned ? "Unpin" : "Pin")}
            </ActionPopoverItem>
            <ActionPopoverItem onClick={() => undefined}>
              {menuItemLabel(IconClock, "Remind me later")}
            </ActionPopoverItem>
            <ActionPopoverItem onClick={() => undefined}>
              {menuItemLabel(IconTrash, "Delete")}
            </ActionPopoverItem>
          </ActionPopover>
        </div>
      ) : null}

      {SHOW_PRIORITY_EYEBROW_PILL && pod.eyebrow ? (
        <Pill
          data-role="agent-hub-priority-pill"
          pillRole="status"
          size="S"
          colorVariant="neutral"
          fill
        >
          {pod.eyebrow}
        </Pill>
      ) : null}

      <div className="agent-hub-priority-pod__heading">
        <Typography
          id={titleId}
          className="agent-hub-priority-pod__title"
          variant={titleAs}
          as={titleAs}
          mb={0}
        >
          {pod.title}
        </Typography>
        <Typography className="agent-hub-priority-pod__subtitle" variant="small" as="p" mb={0}>
          {pod.subtitle}
        </Typography>
      </div>

      <ul className="agent-hub-priority-pod__steps">
        {pod.steps.map((step) => (
          <li
            key={step.id}
            className={`agent-hub-priority-pod__step${
              step.completed ? " agent-hub-priority-pod__step--complete" : ""
            }`}
          >
            <ShellIcon
              icon={step.completed ? IconCircleCheckFilled : IconCircle}
              size={18}
              className="agent-hub-priority-pod__step-icon"
            />
            <span className="agent-hub-priority-pod__step-label">{step.label}</span>
            <span className="agent-hub-priority-pod__sr-only">
              {step.completed ? "Completed" : "Not started"}
            </span>
          </li>
        ))}
      </ul>

      {showProgress ? (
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

      <div className="agent-hub-priority-pod__footer">
        {showTimeEstimate ? (
          <Typography className="agent-hub-priority-pod__estimate" variant="small" as="p" mb={0}>
            Estimated time to complete: {pod.estimatedTimeLabel}
          </Typography>
        ) : null}
        <ButtonNext
          variantType="secondary"
          size="medium"
          onClick={() => onContinue?.(pod.ctaPrompt)}
        >
          {pod.ctaLabel}
        </ButtonNext>
      </div>
    </section>
  );
}
