import {
  useCallback,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
} from "react";
import "./segmented-page-tab-list.css";

export type SegmentedPageTab<TabId extends string> = {
  id: TabId;
  label: string;
  panelId: string;
};

type SegmentedPageTabListProps<TabId extends string> = {
  ariaLabel: string;
  onTabChange: (tabId: TabId) => void;
  selectedTabId: TabId;
  tabs: readonly SegmentedPageTab<TabId>[];
};

function tabLabelsKey<TabId extends string>(
  tabs: readonly SegmentedPageTab<TabId>[],
) {
  return tabs.map((tab) => tab.label).join("|");
}

/**
 * Page-level segmented tabs, shared from the Bank Transactions and Invoices
 * pattern. The widest label sets an equal width for every segment.
 */
export default function SegmentedPageTabList<TabId extends string>({
  ariaLabel,
  onTabChange,
  selectedTabId,
  tabs,
}: SegmentedPageTabListProps<TabId>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const labelsKey = tabLabelsKey(tabs);
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === selectedTabId),
  );

  const syncTrackWidth = useCallback(() => {
    const measureLayer = measureRef.current;
    const root = rootRef.current;
    if (!measureLayer || !root) return;

    const measureItems = measureLayer.querySelectorAll<HTMLElement>(
      ".segmented-page-tab-list__measure-item",
    );
    if (!measureItems.length) return;

    let maxWidth = 0;
    measureItems.forEach((item) => {
      maxWidth = Math.max(maxWidth, item.offsetWidth);
    });

    if (maxWidth > 0) {
      root.style.setProperty(
        "--segmented-page-tab-track-width",
        `${Math.ceil(maxWidth)}px`,
      );
    }
  }, []);

  useLayoutEffect(() => {
    syncTrackWidth();
  }, [labelsKey, syncTrackWidth]);

  useLayoutEffect(() => {
    const measureLayer = measureRef.current;
    if (!measureLayer || typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(() => syncTrackWidth());
    observer.observe(measureLayer);
    return () => observer.disconnect();
  }, [syncTrackWidth]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    let nextIndex = activeIndex;

    if (direction) {
      nextIndex = (activeIndex + direction + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    onTabChange(nextTab.id);
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`#${nextTab.panelId}-tab`)
      ?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`segmented-page-tab-list segmented-page-tab-list--index-${activeIndex}`}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={measureRef}
        className="segmented-page-tab-list__measure"
        aria-hidden="true"
      >
        {tabs.map((tab) => (
          <span key={tab.id} className="segmented-page-tab-list__measure-item">
            {tab.label}
          </span>
        ))}
      </div>

      {tabs.map((tab) => {
        const isSelected = selectedTabId === tab.id;

        return (
          <button
            key={tab.id}
            id={`${tab.panelId}-tab`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls={tab.panelId}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
