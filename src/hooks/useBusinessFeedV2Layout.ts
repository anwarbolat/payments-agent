import { useCallback, useSyncExternalStore } from "react";
import {
  BUSINESS_FEED_V2_SECTION_IDS,
  DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER,
  DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY,
  type BusinessFeedV2SectionId,
  type BusinessFeedV2SectionVisibility,
} from "../data/businessFeedV2Layout";
import { reorderList } from "../utils/reorderList";

export const BUSINESS_FEED_V2_LAYOUT_STORAGE_KEY = "sage-business-feed-v2-layout-v1";

export type BusinessFeedV2LayoutState = {
  order: readonly BusinessFeedV2SectionId[];
  visibility: BusinessFeedV2SectionVisibility;
};

function isSectionId(value: unknown): value is BusinessFeedV2SectionId {
  return (
    typeof value === "string" &&
    (BUSINESS_FEED_V2_SECTION_IDS as readonly string[]).includes(value)
  );
}

function normalizeOrder(order: unknown): readonly BusinessFeedV2SectionId[] {
  if (!Array.isArray(order)) return DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER;

  const seen = new Set<BusinessFeedV2SectionId>();
  const next: BusinessFeedV2SectionId[] = [];

  for (const entry of order) {
    if (isSectionId(entry) && !seen.has(entry)) {
      seen.add(entry);
      next.push(entry);
    }
  }

  for (const id of BUSINESS_FEED_V2_SECTION_IDS) {
    if (!seen.has(id)) {
      next.push(id);
    }
  }

  return next;
}

function readLayout(): BusinessFeedV2LayoutState {
  if (typeof window === "undefined") {
    return {
      order: DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER,
      visibility: DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY,
    };
  }

  try {
    const stored = window.localStorage.getItem(BUSINESS_FEED_V2_LAYOUT_STORAGE_KEY);
    if (!stored) {
      return {
        order: DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER,
        visibility: DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY,
      };
    }

    const parsed = JSON.parse(stored) as {
      order?: unknown;
      visibility?: Partial<BusinessFeedV2SectionVisibility>;
    };

    const visibility = { ...DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY };
    for (const id of BUSINESS_FEED_V2_SECTION_IDS) {
      if (typeof parsed.visibility?.[id] === "boolean") {
        visibility[id] = parsed.visibility[id];
      }
    }

    if (BUSINESS_FEED_V2_SECTION_IDS.every((id) => !visibility[id])) {
      return {
        order: normalizeOrder(parsed.order),
        visibility: DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY,
      };
    }

    return {
      order: normalizeOrder(parsed.order),
      visibility,
    };
  } catch {
    return {
      order: DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER,
      visibility: DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY,
    };
  }
}

let layoutState = readLayout();
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== BUSINESS_FEED_V2_LAYOUT_STORAGE_KEY) return;
  layoutState = readLayout();
  emitChange();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined" && listeners.size === 1) {
    window.addEventListener("storage", syncFromStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined" && listeners.size === 0) {
      window.removeEventListener("storage", syncFromStorage);
    }
  };
}

function getSnapshot() {
  return layoutState;
}

function persist(next: BusinessFeedV2LayoutState) {
  layoutState = next;

  try {
    window.localStorage.setItem(BUSINESS_FEED_V2_LAYOUT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // PROTOTYPE: keep in-memory layout when storage is unavailable.
  }

  emitChange();
}

function countVisibleSections(visibility: BusinessFeedV2SectionVisibility): number {
  return BUSINESS_FEED_V2_SECTION_IDS.filter((id) => visibility[id]).length;
}

/** Persistent feed section order + visibility for Business feed v2. */
export function useBusinessFeedV2Layout() {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => ({
    order: DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER,
    visibility: DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY,
  }));

  const setSectionVisible = useCallback(
    (sectionId: BusinessFeedV2SectionId, visible: boolean) => {
      if (!isSectionId(sectionId)) return;

      const visibleCount = countVisibleSections(current.visibility);
      if (!visible && current.visibility[sectionId] && visibleCount <= 1) return;

      persist({
        ...current,
        visibility: {
          ...current.visibility,
          [sectionId]: visible,
        },
      });
    },
    [current],
  );

  const reorderSections = useCallback(
    (fromId: BusinessFeedV2SectionId, toId: BusinessFeedV2SectionId) => {
      if (!isSectionId(fromId) || !isSectionId(toId)) return;

      persist({
        ...current,
        order: reorderList(current.order, fromId, toId),
      });
    },
    [current],
  );

  const restoreDefaults = useCallback(() => {
    persist({
      order: DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER,
      visibility: DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY,
    });
  }, []);

  return {
    order: current.order,
    visibility: current.visibility,
    setSectionVisible,
    reorderSections,
    restoreDefaults,
    visibleCount: countVisibleSections(current.visibility),
  };
}
