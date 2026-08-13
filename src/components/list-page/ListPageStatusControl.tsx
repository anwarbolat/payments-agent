import { useCallback, useLayoutEffect, useRef, type CSSProperties } from "react";

type ListPageStatusOption<TId extends string> = {
  id: TId;
  label: string;
  panelId: string;
};

type ListPageStatusControlProps<TId extends string> = {
  activeId: TId;
  ariaLabel: string;
  onChange: (id: TId) => void;
  options: readonly ListPageStatusOption<TId>[];
};

function optionLabelsKey<TId extends string>(options: readonly ListPageStatusOption<TId>[]) {
  return options.map((option) => option.label).join("|");
}

/**
 * Segmented content switcher — same visual pattern as bank Pending / Posted / Excluded.
 * Segment width is measured from the longest label so columns stay equal without excess margin.
 */
export default function ListPageStatusControl<TId extends string>({
  activeId,
  ariaLabel,
  onChange,
  options,
}: ListPageStatusControlProps<TId>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const labelKey = optionLabelsKey(options);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.id === activeId),
  );

  const syncTrackWidth = useCallback(() => {
    const measureLayer = measureRef.current;
    const root = rootRef.current;
    if (!measureLayer || !root) return;

    const measureItems = measureLayer.querySelectorAll<HTMLElement>(
      ".list-page-status-control__measure-item",
    );
    if (!measureItems.length) return;

    let maxWidth = 0;
    measureItems.forEach((item) => {
      maxWidth = Math.max(maxWidth, item.offsetWidth);
    });

    if (maxWidth > 0) {
      const nextWidth = `${Math.ceil(maxWidth)}px`;
      const currentWidth = root.style.getPropertyValue("--list-page-status-track-width");
      if (currentWidth !== nextWidth) {
        root.style.setProperty("--list-page-status-track-width", nextWidth);
      }
    }
  }, []);

  useLayoutEffect(() => {
    syncTrackWidth();
  }, [labelKey, syncTrackWidth]);

  useLayoutEffect(() => {
    const measureLayer = measureRef.current;
    if (!measureLayer || typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(() => {
      requestAnimationFrame(() => syncTrackWidth());
    });
    observer.observe(measureLayer);
    return () => observer.disconnect();
  }, [syncTrackWidth]);

  return (
    <div
      ref={rootRef}
      className={`list-page-status-control list-page-status-control--index-${activeIndex}`}
      style={{ "--list-page-status-count": options.length } as CSSProperties}
      role="group"
      aria-label={ariaLabel}
    >
      <div
        ref={measureRef}
        className="list-page-status-control__measure"
        aria-hidden="true"
      >
        {options.map((option) => (
          <span key={option.id} className="list-page-status-control__measure-item">
            {option.label}
          </span>
        ))}
      </div>

      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={activeId === option.id}
          aria-controls={option.panelId}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export type { ListPageStatusOption };
