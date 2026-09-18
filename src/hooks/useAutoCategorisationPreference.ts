import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "sage-auto-categorisation-enabled";
const CHANGE_EVENT = "sage-auto-categorisation-change";

function readStoredPreference(fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return fallback;
    return raw === "true";
  } catch {
    return fallback;
  }
}

function writeStoredPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // PROTOTYPE: ignore quota / private-mode failures — in-memory state still works.
  }
  window.dispatchEvent(
    new CustomEvent(CHANGE_EVENT, { detail: { enabled } }),
  );
}

/**
 * Shared Free-plan auto-categorisation preference for Settings and Transactions.
 * Persists in localStorage so both surfaces stay in sync for the prototype.
 */
export function useAutoCategorisationPreference(defaultEnabled = true) {
  const [enabled, setEnabledState] = useState(() =>
    typeof window === "undefined" ? defaultEnabled : readStoredPreference(defaultEnabled),
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue != null) {
        setEnabledState(event.newValue === "true");
      }
    };
    const onLocalChange = (event: Event) => {
      const detail = (event as CustomEvent<{ enabled: boolean }>).detail;
      if (typeof detail?.enabled === "boolean") {
        setEnabledState(detail.enabled);
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(CHANGE_EVENT, onLocalChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(CHANGE_EVENT, onLocalChange);
    };
  }, []);

  const setEnabled = useCallback((next: boolean | ((previous: boolean) => boolean)) => {
    setEnabledState((previous) => {
      const resolved = typeof next === "function" ? next(previous) : next;
      writeStoredPreference(resolved);
      return resolved;
    });
  }, []);

  return { enabled, setEnabled } as const;
}
