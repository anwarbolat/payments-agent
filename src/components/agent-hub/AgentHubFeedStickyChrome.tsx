import { useEffect, useRef, useState, type ReactNode } from "react";

type AgentHubFeedStickyChromeProps = {
  children: ReactNode;
};

/**
 * v2 — pins composer + tabs while scrolling. Keeps a 16px top gutter when stuck;
 * 16px below tabs at rest, collapsing when stuck so feed content scrolls under the tab row.
 */
export function AgentHubFeedStickyChrome({ children }: AgentHubFeedStickyChromeProps) {
  const [isStuck, setIsStuck] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const root = sentinel.closest(".ask-sage__hub");
    const observer = new IntersectionObserver(
      ([entry]) => {
        const rootBounds = entry.rootBounds;
        if (!rootBounds) {
          setIsStuck(!entry.isIntersecting);
          return;
        }
        // Stuck only once the sentinel has scrolled above the hub — not when it sits below the fold
        setIsStuck(entry.boundingClientRect.top < rootBounds.top);
      },
      { root: root instanceof Element ? root : null, threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinelRef} className="agent-hub-feed-sticky-sentinel" aria-hidden="true" />
      <div
        className={`agent-hub-feed-sticky-chrome${
          isStuck ? " agent-hub-feed-sticky-chrome--stuck" : ""
        }`}
      >
        {children}
      </div>
    </>
  );
}
