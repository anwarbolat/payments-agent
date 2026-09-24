import { useLayoutEffect, useState, type RefObject } from "react";

function readTokenLength(element: HTMLElement, token: string, fallback: number) {
  const raw = getComputedStyle(element).getPropertyValue(token).trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Splits a vertical flat nav when the list runs out of height.
 * Reserves one row for the “More” control when items do not all fit.
 */
export function useVerticalNavOverflow(
  totalItemCount: number,
  enabled: boolean,
  containerRef: RefObject<HTMLElement | null>,
) {
  const [visibleCount, setVisibleCount] = useState(totalItemCount);

  useLayoutEffect(() => {
    if (!enabled || totalItemCount === 0) {
      setVisibleCount(totalItemCount);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const rowHeight = readTokenLength(container, "--product-shell-nav-item-height", 32);
      const gap = readTokenLength(container, "--spacing025", 4);
      const available = container.clientHeight;

      if (available <= 0) {
        setVisibleCount(totalItemCount);
        return;
      }

      const blockHeight = (count: number) => {
        if (count <= 0) return 0;
        return count * rowHeight + (count - 1) * gap;
      };

      if (blockHeight(totalItemCount) <= available) {
        setVisibleCount(totalItemCount);
        return;
      }

      const moreRow = rowHeight + gap;
      let count = totalItemCount;
      while (count > 0 && blockHeight(count) + moreRow > available) {
        count -= 1;
      }

      setVisibleCount(count);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);

    return () => observer.disconnect();
  }, [containerRef, enabled, totalItemCount]);

  const overflowCount = Math.max(0, totalItemCount - visibleCount);

  return {
    visibleCount,
    overflowCount,
    hasOverflow: overflowCount > 0,
  };
}
