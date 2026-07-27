import Box from "carbon-react/lib/components/box";
import Preview from "carbon-react/lib/components/preview";

const ACTIVITY_SKELETON_ROWS = 6;

type AgentHubPriorityPodSkeletonProps = {
  /** Morning admin pod — pill, steps, progress, and estimate */
  variant?: "workflow" | "compact";
};

function AgentHubPriorityPodSkeleton({ variant = "compact" }: AgentHubPriorityPodSkeletonProps) {
  const stepCount = variant === "workflow" ? 3 : 1;

  return (
    <section
      className="agent-hub-priority-pod agent-hub-priority-pod--has-menu agent-hub-feed-v3-skeleton__pod"
      aria-hidden="true"
    >
      {variant === "workflow" ? (
        <Preview loading width="120px" height="24px" shape="rectangle-round" />
      ) : null}
      <div className="agent-hub-feed-v3-skeleton__pod-heading">
        <Preview loading width="min(100%, 220px)" height="21px" shape="text" />
        <Preview loading width="min(100%, 420px)" height="16px" shape="text" mt="8px" />
      </div>
      <ul className="agent-hub-feed-v3-skeleton__steps">
        {Array.from({ length: stepCount }, (_, index) => (
          <li key={index} className="agent-hub-feed-v3-skeleton__step">
            <Preview loading width="16px" height="16px" shape="circle" />
            <Preview
              loading
              width={index === 0 ? "min(100%, 200px)" : "min(100%, 240px)"}
              height="16px"
              shape="text"
            />
          </li>
        ))}
      </ul>
      {variant === "workflow" ? (
        <>
          <Preview loading width="100%" height="6px" shape="rectangle-round" />
          <Preview loading width="min(100%, 200px)" height="14px" shape="text" />
        </>
      ) : null}
      <Box display="flex" justifyContent="flex-end" width="100%">
        <Preview loading width="155px" height="40px" shape="rectangle-round" />
      </Box>
      <div className="agent-hub-feed-v3-skeleton__pod-menu">
        <Preview loading width="32px" height="32px" shape="rectangle-round" />
      </div>
    </section>
  );
}

/**
 * Business feed v3 loading placeholder — mirrors hero, composer, For you pods, and Latest activity.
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
        <div className="agent-hub-page__primary">
          <Box className="agent-hub-page__hero" display="flex" justifyContent="space-between" alignItems="flex-end">
            <Box display="flex" flexDirection="column" gap="8px" minWidth={0}>
              <Preview loading width="min(100%, 160px)" height="14px" shape="text" />
              <Preview loading width="min(100%, 320px)" height="38px" shape="text" />
            </Box>
            <Box display="flex" gap="8px" flexShrink={0}>
              <Preview loading width="32px" height="32px" shape="circle" />
              <Preview loading width="32px" height="32px" shape="circle" />
              <Preview loading width="32px" height="32px" shape="circle" />
            </Box>
          </Box>

          <div className="agent-hub-feed-v3-skeleton__composer">
            <Preview loading width="100%" height="88px" shape="rectangle-round" />
          </div>

          <div className="agent-hub-work-column agent-hub-feed-v3-skeleton__work-column">
            <Preview loading width="72px" height="22px" shape="text" />
            <AgentHubPriorityPodSkeleton variant="workflow" />
            <AgentHubPriorityPodSkeleton variant="compact" />
            <AgentHubPriorityPodSkeleton variant="compact" />
          </div>
        </div>

        <aside className="agent-hub-page__aside">
          <section className="agent-hub-activity-panel agent-hub-feed-v3-skeleton__activity" aria-hidden="true">
            <Preview loading width="120px" height="22px" shape="text" />
            <ol className="agent-hub-feed-v3-skeleton__activity-list">
              {Array.from({ length: ACTIVITY_SKELETON_ROWS }, (_, index) => (
                <li key={index} className="agent-hub-feed-v3-skeleton__activity-item">
                  <Preview loading width="56px" height="14px" shape="text" />
                  <Preview
                    loading
                    width={index % 2 === 0 ? "min(100%, 180px)" : "min(100%, 140px)"}
                    height="16px"
                    shape="text"
                    mt="4px"
                  />
                </li>
              ))}
            </ol>
            <Preview loading width="96px" height="16px" shape="text" />
          </section>
        </aside>
      </div>
    </div>
  );
}
