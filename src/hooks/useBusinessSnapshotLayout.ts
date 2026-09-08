import { useCallback, useSyncExternalStore } from "react";
import {
  BUSINESS_SNAPSHOT_SECTION_IDS,
  DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY,
  type BusinessSnapshotSectionId,
  type BusinessSnapshotVisibility,
} from "../data/businessSnapshotSections";
import { reorderList } from "../utils/reorderList";

export const BUSINESS_SNAPSHOT_LAYOUT_STORAGE_KEY = "sage-business-snapshot-layout-v1";

/** Legacy key — migrated on first read. */
const LEGACY_VISIBILITY_STORAGE_KEY = "sage-business-snapshot-visibility-v1";

export type BusinessSnapshotLayoutState = {
  visibility: BusinessSnapshotVisibility;
  order: readonly BusinessSnapshotSectionId[];
};

const DEFAULT_ORDER: readonly BusinessSnapshotSectionId[] = BUSINESS_SNAPSHOT_SECTION_IDS;

function isSectionId(value: unknown): value is BusinessSnapshotSectionId {
  return (
    typeof value === "string" &&
    (BUSINESS_SNAPSHOT_SECTION_IDS as readonly string[]).includes(value)
  );
}

function normalizeOrder(order: unknown): readonly BusinessSnapshotSectionId[] {
  if (!Array.isArray(order)) return DEFAULT_ORDER;

  const seen = new Set<BusinessSnapshotSectionId>();
  const next: BusinessSnapshotSectionId[] = [];

  for (const entry of order) {
    if (isSectionId(entry) && !seen.has(entry)) {
      seen.add(entry);
      next.push(entry);
    }
  }

  for (const id of BUSINESS_SNAPSHOT_SECTION_IDS) {
    if (!seen.has(id)) {
      next.push(id);
    }
  }

  return next;
}

function readLayout(): BusinessSnapshotLayoutState {
  if (typeof window === "undefined") {
    return {
      visibility: DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY,
      order: DEFAULT_ORDER,
    };
  }

  try {
    const stored = window.localStorage.getItem(BUSINESS_SNAPSHOT_LAYOUT_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as {
        visibility?: Partial<BusinessSnapshotVisibility>;
        order?: unknown;
      };
      const visibility = { ...DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY };

      for (const id of BUSINESS_SNAPSHOT_SECTION_IDS) {
        if (typeof parsed.visibility?.[id] === "boolean") {
          visibility[id] = parsed.visibility[id];
        }
      }

      if (BUSINESS_SNAPSHOT_SECTION_IDS.every((id) => !visibility[id])) {
        return {
          visibility: DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY,
          order: normalizeOrder(parsed.order),
        };
      }

      return {
        visibility,
        order: normalizeOrder(parsed.order),
      };
    }

    const legacy = window.localStorage.getItem(LEGACY_VISIBILITY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as Partial<BusinessSnapshotVisibility>;
      const visibility = { ...DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY };

      for (const id of BUSINESS_SNAPSHOT_SECTION_IDS) {
        if (typeof parsed[id] === "boolean") {
          visibility[id] = parsed[id];
        }
      }

      return {
        visibility,
        order: DEFAULT_ORDER,
      };
    }
  } catch {
    // fall through
  }

  return {
    visibility: DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY,
    order: DEFAULT_ORDER,
  };
}

let layoutState = readLayout();
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (
    event.key !== BUSINESS_SNAPSHOT_LAYOUT_STORAGE_KEY &&
    event.key !== LEGACY_VISIBILITY_STORAGE_KEY
  ) {
    return;
  }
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

function persist(next: BusinessSnapshotLayoutState) {
  layoutState = next;

  try {
    window.localStorage.setItem(
      BUSINESS_SNAPSHOT_LAYOUT_STORAGE_KEY,
      JSON.stringify({
        visibility: next.visibility,
        order: next.order,
      }),
    );
  } catch {
    // PROTOTYPE: keep in-memory layout when storage is unavailable.
  }

  emitChange();
}

export function countVisibleBusinessSnapshotSections(
  value: BusinessSnapshotVisibility,
): number {
  return BUSINESS_SNAPSHOT_SECTION_IDS.filter((id) => value[id]).length;
}

/** Persistent prototype layout for Business snapshot tiles (visibility + order). */
export function useBusinessSnapshotLayout() {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => ({
      visibility: DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY,
      order: DEFAULT_ORDER,
    }),
  );

  const setSectionVisible = useCallback(
    (sectionId: BusinessSnapshotSectionId, visible: boolean) => {
      if (!isSectionId(sectionId)) return;

      const visibleCount = countVisibleBusinessSnapshotSections(current.visibility);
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
    (fromId: BusinessSnapshotSectionId, toId: BusinessSnapshotSectionId) => {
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
      visibility: { ...DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY },
      order: DEFAULT_ORDER,
    });
  }, []);

  return {
    visibility: current.visibility,
    order: current.order,
    setSectionVisible,
    reorderSections,
    restoreDefaults,
    visibleCount: countVisibleBusinessSnapshotSections(current.visibility),
  };
}

/** @deprecated Use useBusinessSnapshotLayout — kept for v1 callers. */
export function useBusinessSnapshotVisibility() {
  const layout = useBusinessSnapshotLayout();
  return {
    visibility: layout.visibility,
    setSectionVisible: layout.setSectionVisible,
    restoreDefaults: layout.restoreDefaults,
    visibleCount: layout.visibleCount,
  };
}

export const BUSINESS_SNAPSHOT_VISIBILITY_STORAGE_KEY = BUSINESS_SNAPSHOT_LAYOUT_STORAGE_KEY;
