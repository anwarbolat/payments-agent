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
  /**
   * `equal` (default) — every segment uses the longest label width.
   * `hug` — each segment sizes to its own label, like auto-layout hug in Figma.
   */
  layout?: "equal" | "hug";
};

function optionLabelsKey<TId extends string>(options: readonly ListPageStatusOption<TId>[]) {
  return options.map((option) => option.label).join("|");
}

/**
 * Segmented content switcher — same visual pattern as bank Pending / Posted / Excluded.
 * Equal layout measures the longest label so columns stay even.
 * Hug layout lets each label set its own width.
 */
export default function ListPageStatusControl<TId extends string>({
  activeId,
  ariaLabel,
  onChange,
  options,
  layout = "equal",
}: ListPageStatusControlProps<TId>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const labelKey = optionLabelsKey(options);
  const isHugLayout = layout === "hug";
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.id === activeId),
  );

  const syncEqualTrackWidth = useCallback(() => {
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

  const syncHugThumb = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;

    const activeButton = root.querySelector<HTMLButtonElement>(
      'button[aria-pressed="true"]',
    );
    if (!activeButton) return;

    root.style.setProperty(
      "--list-page-status-thumb-width",
      `${activeButton.offsetWidth}px`,
    );
    root.style.setProperty(
      "--list-page-status-thumb-offset",
      `${activeButton.offsetLeft}px`,
    );
  }, []);

  useLayoutEffect(() => {
    if (!isHugLayout) {
      syncEqualTrackWidth();
    }
  }, [isHugLayout, labelKey, syncEqualTrackWidth]);

  useLayoutEffect(() => {
    if (isHugLayout) {
      syncHugThumb();
    }
  }, [isHugLayout, activeId, labelKey, syncHugThumb]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return undefined;

    const observed = isHugLayout ? rootRef.current : measureRef.current;
    if (!observed) return undefined;

    const observer = new ResizeObserver(() => {
      if (isHugLayout) {
        syncHugThumb();
        return;
      }
      syncEqualTrackWidth();
    });
    observer.observe(observed);
    return () => observer.disconnect();
  }, [isHugLayout, syncEqualTrackWidth, syncHugThumb]);

  return (
    <div
      ref={rootRef}
      className={[
        "list-page-status-control",
        `list-page-status-control--index-${activeIndex}`,
        isHugLayout ? "list-page-status-control--hug" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--list-page-status-count": options.length,
          "--list-page-status-index": activeIndex,
        } as CSSProperties
      }
      role="group"
      aria-label={ariaLabel}
    >
      {isHugLayout ? null : (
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
      )}

      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={activeId === option.id}
          aria-controls={option.panelId}
          onMouseDown={(event) => {
            // Keep focus from scrolling the list when switching tabs (mouse).
            event.preventDefault();
          }}
          onClick={(event) => {
            onChange(option.id);
            event.currentTarget.focus({ preventScroll: true });
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export type { ListPageStatusOption };
