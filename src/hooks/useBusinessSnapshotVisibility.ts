import { useCallback, useSyncExternalStore } from "react";
import {
  BUSINESS_SNAPSHOT_SECTION_IDS,
  DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY,
  type BusinessSnapshotSectionId,
  type BusinessSnapshotVisibility,
} from "../data/businessSnapshotSections";

export const BUSINESS_SNAPSHOT_VISIBILITY_STORAGE_KEY =
  "sage-business-snapshot-visibility-v1";

function isSectionId(value: unknown): value is BusinessSnapshotSectionId {
  return (
    typeof value === "string" &&
    (BUSINESS_SNAPSHOT_SECTION_IDS as readonly string[]).includes(value)
  );
}

function readVisibility(): BusinessSnapshotVisibility {
  if (typeof window === "undefined") return DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY;

  try {
    const stored = window.localStorage.getItem(BUSINESS_SNAPSHOT_VISIBILITY_STORAGE_KEY);
    if (!stored) return DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY;

    const parsed = JSON.parse(stored) as Partial<BusinessSnapshotVisibility>;
    const next = { ...DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY };

    for (const id of BUSINESS_SNAPSHOT_SECTION_IDS) {
      if (typeof parsed[id] === "boolean") {
        next[id] = parsed[id];
      }
    }

    if (BUSINESS_SNAPSHOT_SECTION_IDS.every((id) => !next[id])) {
      return DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY;
    }

    return next;
  } catch {
    return DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY;
  }
}

let visibility = readVisibility();
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== BUSINESS_SNAPSHOT_VISIBILITY_STORAGE_KEY) return;
  visibility = readVisibility();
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
  return visibility;
}

function persist(next: BusinessSnapshotVisibility) {
  visibility = next;

  try {
    window.localStorage.setItem(
      BUSINESS_SNAPSHOT_VISIBILITY_STORAGE_KEY,
      JSON.stringify(next),
    );
  } catch {
    // PROTOTYPE: keep in-memory visibility when storage is unavailable.
  }

  emitChange();
}

export function countVisibleBusinessSnapshotSections(
  value: BusinessSnapshotVisibility,
): number {
  return BUSINESS_SNAPSHOT_SECTION_IDS.filter((id) => value[id]).length;
}

/** Persistent prototype preference for Business snapshot section visibility. */
export function useBusinessSnapshotVisibility() {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY,
  );

  const setSectionVisible = useCallback(
    (sectionId: BusinessSnapshotSectionId, visible: boolean) => {
      if (!isSectionId(sectionId)) return;

      const visibleCount = countVisibleBusinessSnapshotSections(current);
      if (!visible && current[sectionId] && visibleCount <= 1) return;

      persist({
        ...current,
        [sectionId]: visible,
      });
    },
    [current],
  );

  const restoreDefaults = useCallback(() => {
    persist({ ...DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY });
  }, []);

  return {
    visibility: current,
    setSectionVisible,
    restoreDefaults,
    visibleCount: countVisibleBusinessSnapshotSections(current),
  };
}
