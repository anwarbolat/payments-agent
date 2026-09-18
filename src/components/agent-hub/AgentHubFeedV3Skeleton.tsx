import Preview from "carbon-react/lib/components/preview";
import type { AgentHubTask } from "../../data/agentHubData";
import {
  AGENT_HUB_PRIORITY_POD_V2_BANKING,
  AGENT_HUB_PRIORITY_POD_V2_DAILY_BRIEFING,
  AGENT_HUB_PRIORITY_POD_V2_SETUP_GUIDE,
  AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN,
  AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK,
  type AgentHubPriorityPod,
} from "../../data/agentHubPriorityPodData";
import { formatTimeOfDayBriefingPodTitle } from "../../utils/timeOfDayGreeting";

/** Rough text preview width from copy length (keeps skeleton aligned with loaded content). */
function previewWidthForText(text: string, minPx = 72, maxPx = 420): string {
  const px = Math.min(maxPx, Math.max(minPx, Math.round(text.length * 6.5)));
  return `min(100%, ${px}px)`;
}

function previewWidthForButton(label: string): string {
  return `min(100%, ${Math.max(120, Math.round(label.length * 7.5))}px)`;
}

type AgentHubPriorityPodSkeletonProps = {
  pod: AgentHubPriorityPod;
  actionsMenuPlacement?: "corner" | "footer";
};

function AgentHubPriorityPodSkeleton({
  pod,
  actionsMenuPlacement = "corner",
}: AgentHubPriorityPodSkeletonProps) {
  const showProgress = pod.showProgress !== false;
  const showTimeEstimate = pod.showTimeEstimate !== false;
  const showSteps = pod.showSteps !== false && pod.steps.length > 0;
  const showEyebrowPill = Boolean(pod.showEyebrow && pod.eyebrow);
  const completedCount = pod.steps.filter((step) => step.completed).length;
  const totalCount = pod.steps.length;
  const progressLabel = `${completedCount} of ${totalCount} completed`;
  const menuInFooter = actionsMenuPlacement === "footer";

  return (
    <section
      className={[
        "agent-hub-priority-pod",
        "agent-hub-priority-pod--has-menu",
        menuInFooter ? "agent-hub-priority-pod--menu-in-footer" : "",
        "agent-hub-feed-v3-skeleton__pod",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {!menuInFooter ? (
        <div className="agent-hub-priority-pod__corner">
          <div className="agent-hub-priority-pod__menu">
            <Preview loading width="32px" height="32px" shape="rectangle-round" />
          </div>
        </div>
      ) : null}

      <div className="agent-hub-priority-pod__heading">
        <div className="agent-hub-priority-pod__title-row">
          <Preview
            loading
            width={previewWidthForText(pod.title, 120, 320)}
            height="21px"
            shape="text"
          />
          {showEyebrowPill ? (
            <Preview loading width="108px" height="20px" shape="rectangle-round" />
          ) : null}
        </div>
        {pod.subtitleLines?.length ? (
          pod.subtitleLines.map((line) => (
            <Preview
              key={line.text}
              loading
              width={previewWidthForText(line.text, 200, 480)}
              height="16px"
              shape="text"
            />
          ))
        ) : (
          <Preview
            loading
            width={previewWidthForText(pod.subtitle, 200, 480)}
            height="16px"
            shape="text"
          />
        )}
      </div>

      {showSteps ? (
        <ul className="agent-hub-priority-pod__steps agent-hub-feed-v3-skeleton__steps">
          {pod.steps.map((step) => (
            <li key={step.id} className="agent-hub-priority-pod__step agent-hub-feed-v3-skeleton__step">
              <Preview loading width="18px" height="18px" shape="circle" />
              <Preview
                loading
                width={previewWidthForText(step.label, 100, 360)}
                height="16px"
                shape="text"
              />
            </li>
          ))}
        </ul>
      ) : null}

      {showProgress ? (
        <div className="agent-hub-priority-pod__progress agent-hub-feed-v3-skeleton__progress">
          <Preview
            loading
            width={previewWidthForText(progressLabel, 100, 160)}
            height="14px"
            shape="text"
          />
          <Preview loading width="100%" height="8px" shape="rectangle-round" />
        </div>
      ) : null}

      <div
        className={[
          "agent-hub-priority-pod__footer",
          !showTimeEstimate ? "agent-hub-feed-v3-skeleton__footer--cta-only" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {showTimeEstimate ? (
          <Preview
            loading
            width={previewWidthForText(`Estimated time to complete: ${pod.estimatedTimeLabel}`, 160, 280)}
            height="14px"
            shape="text"
          />
        ) : null}
        <div className="agent-hub-priority-pod__footer-actions">
          <Preview
            loading
            width={previewWidthForButton(pod.ctaLabel)}
            height="40px"
            shape="rectangle-round"
          />
          {menuInFooter ? (
            <Preview loading width="32px" height="32px" shape="rectangle-round" />
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** For you priority pods — deferred load on Business feed v2 */
export function AgentHubFeedForYouSkeleton({
  actionsMenuPlacement = "corner",
  hideEyebrowPills = false,
  includeSetupGuidePod = true,
  loadingAriaLabel = "Loading For you recommendations",
}: {
  actionsMenuPlacement?: "corner" | "footer";
  hideEyebrowPills?: boolean;
  /** v2 rail only — setup guide cross-link is omitted from v1 For you */
  includeSetupGuidePod?: boolean;
  loadingAriaLabel?: string;
} = {}) {
  const withEyebrow = (pod: AgentHubPriorityPod): AgentHubPriorityPod =>
    hideEyebrowPills ? { ...pod, showEyebrow: false } : pod;

  return (
    <div
      className="agent-hub-feed-v3-skeleton__for-you"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={loadingAriaLabel}
    >
      {includeSetupGuidePod ? (
        <AgentHubPriorityPodSkeleton
          pod={withEyebrow(AGENT_HUB_PRIORITY_POD_V2_SETUP_GUIDE)}
          actionsMenuPlacement={actionsMenuPlacement}
        />
      ) : null}
      <AgentHubPriorityPodSkeleton
        pod={withEyebrow({
          ...AGENT_HUB_PRIORITY_POD_V2_DAILY_BRIEFING,
          title: formatTimeOfDayBriefingPodTitle(),
        })}
        actionsMenuPlacement={actionsMenuPlacement}
      />
      <AgentHubPriorityPodSkeleton
        pod={withEyebrow(AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN)}
        actionsMenuPlacement={actionsMenuPlacement}
      />
      <AgentHubPriorityPodSkeleton
        pod={withEyebrow(AGENT_HUB_PRIORITY_POD_V2_BANKING)}
        actionsMenuPlacement={actionsMenuPlacement}
      />
      <AgentHubPriorityPodSkeleton
        pod={withEyebrow(AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK)}
        actionsMenuPlacement={actionsMenuPlacement}
      />
    </div>
  );
}

type AgentHubFeedLatestActivitySkeletonProps = {
  /** Same tasks as the loaded panel — sizes placeholders to match real copy */
  tasks: AgentHubTask[];
  maxItems?: number;
};

/** Latest activity rail — deferred load on Business feed v2 */
export function AgentHubFeedLatestActivitySkeleton({
  tasks,
  maxItems = 6,
}: AgentHubFeedLatestActivitySkeletonProps) {
  const visibleTasks = tasks.slice(0, maxItems);
  const rowCount = Math.max(visibleTasks.length, maxItems);

  return (
    <section
      className="agent-hub-activity-panel agent-hub-feed-v3-skeleton__activity"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading recent activity"
    >
      <div className="agent-hub-activity-panel__heading agent-hub-feed-v3-skeleton__activity-heading">
        <Preview loading width="120px" height="22px" shape="text" />
      </div>

      <div className="agent-hub-activity-panel__timeline">
        <ol className="agent-hub-activity-panel__list">
          {Array.from({ length: rowCount }, (_, index) => {
            const task = visibleTasks[index];
            const timeWidth = task
              ? previewWidthForText(task.timestamp, 48, 88)
              : "56px";
            const titleWidth = task
              ? previewWidthForText(task.title, 120, 320)
              : index % 3 === 0
                ? "min(100%, 200px)"
                : index % 3 === 1
                  ? "min(100%, 160px)"
                  : "min(100%, 180px)";

            return (
              <li key={task?.id ?? `activity-skeleton-${index}`} className="agent-hub-activity-panel__item">
                <div
                  className="agent-hub-activity-panel__item-button agent-hub-feed-v3-skeleton__activity-button"
                  aria-hidden="true"
                >
                  <span className="agent-hub-activity-panel__time">
                    <Preview
                      loading
                      width={timeWidth}
                      height="14px"
                      shape="text"
                    />
                  </span>
                  <span className="agent-hub-activity-panel__title">
                    <Preview
                      loading
                      width={titleWidth}
                      height="16px"
                      shape="text"
                    />
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <span
          className="agent-hub-activity-panel__view-all agent-hub-feed-v3-skeleton__view-all"
          aria-hidden="true"
        >
          <Preview loading width="88px" height="16px" shape="text" />
          <Preview loading width="16px" height="16px" shape="rectangle-round" />
        </span>
      </div>
    </section>
  );
}
