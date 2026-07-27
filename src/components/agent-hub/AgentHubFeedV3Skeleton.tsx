import Box from "carbon-react/lib/components/box";
import Preview from "carbon-react/lib/components/preview";

const ACTIVITY_SKELETON_ROWS = 6;
const CONNECTOR_AVATAR_COUNT = 3;

type AgentHubPriorityPodSkeletonProps = {
  /** Morning admin — full workflow with progress and estimate */
  variant?: "workflow" | "compact";
};

function AgentHubPriorityPodSkeleton({ variant = "compact" }: AgentHubPriorityPodSkeletonProps) {
  const stepCount = variant === "workflow" ? 3 : 1;
  const stepWidths =
    variant === "workflow"
      ? ["min(100%, 220px)", "min(100%, 200px)", "min(100%, 160px)"]
      : ["min(100%, 280px)"];

  return (
    <section
      className="agent-hub-priority-pod agent-hub-priority-pod--has-menu agent-hub-feed-v3-skeleton__pod"
      aria-hidden="true"
    >
      <div className="agent-hub-priority-pod__heading">
        <Preview loading width="min(100%, 240px)" height="21px" shape="text" />
        <Preview loading width="min(100%, 420px)" height="16px" shape="text" mt="8px" />
      </div>

      <ul className="agent-hub-priority-pod__steps agent-hub-feed-v3-skeleton__steps">
        {Array.from({ length: stepCount }, (_, index) => (
          <li key={index} className="agent-hub-priority-pod__step agent-hub-feed-v3-skeleton__step">
            <Preview loading width="18px" height="18px" shape="circle" />
            <Preview loading width={stepWidths[index] ?? "min(100%, 200px)"} height="16px" shape="text" />
          </li>
        ))}
      </ul>

      {variant === "workflow" ? (
        <div className="agent-hub-priority-pod__progress">
          <Preview loading width="100%" height="6px" shape="rectangle-round" />
        </div>
      ) : null}

      <div className="agent-hub-priority-pod__footer">
        {variant === "workflow" ? (
          <Preview loading width="min(100%, 200px)" height="14px" shape="text" />
        ) : null}
        <Preview loading width="155px" height="40px" shape="rectangle-round" />
      </div>

      <div className="agent-hub-priority-pod__menu agent-hub-priority-pod__menu--corner">
        <Preview loading width="32px" height="32px" shape="rectangle-round" />
      </div>
    </section>
  );
}

function AgentHubFeedAccessSkeleton() {
  return (
    <div className="agent-hub-feed-access" aria-hidden="true">
      <div className="agent-hub-feed-access__stack">
        {Array.from({ length: CONNECTOR_AVATAR_COUNT }, (_, index) => (
          <span key={index} className="agent-hub-feed-access__avatar">
            <Preview loading width="32px" height="32px" shape="circle" />
          </span>
        ))}
      </div>
      <div className="agent-hub-feed-access__menu">
        <Preview loading width="32px" height="32px" shape="rectangle-round" />
      </div>
    </div>
  );
}

function AgentHubComposerSkeleton() {
  return (
    <div className="agent-hub-composer agent-hub-composer--scroll-with-page">
      <div
        className="sage-copilot-chat-composer sage-copilot-chat-composer--multiline sage-copilot-chat-composer--multiline-inline-actions agent-hub-feed-v3-skeleton__composer-shell"
        aria-hidden="true"
      >
        <div className="sage-copilot-chat-composer__input-section agent-hub-feed-v3-skeleton__composer-grid">
          <Preview loading width="100%" height="20px" shape="text" />
          <Preview loading width="32px" height="32px" shape="circle" />
          <Preview loading width="32px" height="32px" shape="circle" />
        </div>
      </div>
    </div>
  );
}

/**
 * Business feed v2 loading placeholder — mirrors hero, composer, For you pods, and Latest activity.
 */
export function AgentHubFeedV3Skeleton() {
  return (
    <div
      className="agent-hub-page ask-sage__agent-hub agent-hub-page--feed-tabs agent-hub-feed-v3-skeleton"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading business feed"
    >
      <div className="agent-hub-page__columns">
        <div className="agent-hub-page__primary agent-hub-feed-v3-skeleton__primary">
          <Box className="agent-hub-page__hero">
            <Box className="agent-hub-page__intro">
              <div className="agent-hub-page__title-block">
                <Preview loading width="min(100%, 140px)" height="14px" shape="text" />
                <Preview loading width="min(100%, 320px)" height="38px" shape="text" mt="4px" />
              </div>
            </Box>
            <AgentHubFeedAccessSkeleton />
          </Box>

          <div className="agent-hub-workspace">
            <AgentHubComposerSkeleton />

            <div className="agent-hub-work-column">
              <header className="agent-hub-feed-section__header">
                <Preview loading width="72px" height="22px" shape="text" />
              </header>
              <AgentHubPriorityPodSkeleton variant="workflow" />
              <AgentHubPriorityPodSkeleton variant="compact" />
              <AgentHubPriorityPodSkeleton variant="compact" />
            </div>
          </div>
        </div>

        <aside className="agent-hub-page__aside">
          <section className="agent-hub-activity-panel agent-hub-feed-v3-skeleton__activity" aria-hidden="true">
            <Preview loading width="120px" height="22px" shape="text" />
            <div className="agent-hub-activity-panel__timeline">
              <ol className="agent-hub-activity-panel__list">
                {Array.from({ length: ACTIVITY_SKELETON_ROWS }, (_, index) => (
                  <li key={index} className="agent-hub-activity-panel__item agent-hub-feed-v3-skeleton__activity-item">
                    <Preview loading width="56px" height="14px" shape="text" />
                    <Preview
                      loading
                      width={index % 3 === 0 ? "min(100%, 200px)" : index % 3 === 1 ? "min(100%, 160px)" : "min(100%, 180px)"}
                      height="16px"
                      shape="text"
                      mt="4px"
                    />
                  </li>
                ))}
              </ol>
              <Preview loading width="108px" height="16px" shape="text" />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
