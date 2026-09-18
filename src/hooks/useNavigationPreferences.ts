import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_NAVIGATION_AUDIENCE,
  DEFAULT_NAVIGATION_MODE,
  DEFAULT_PROTOTYPE_PERSONA,
  isNavigationMode,
  isPrototypePersona,
  PROTOTYPE_PERSONA_PRESETS,
  type NavigationAudience,
  type NavigationMode,
  type PrototypePersona,
} from "../data/globalNavigation";
import { isAccountantClientId } from "../data/accountantClientsData";

type NavigationPreferences = {
  mode: NavigationMode;
  audience: NavigationAudience;
  selectedAppId: string | null;
  /** Accountant V2 — client whose account actions are open in the Clients panel. */
  selectedClientId: string | null;
  /** PROTOTYPE ONLY — product experience chosen from the persona toggle. */
  persona: PrototypePersona;
};

// Bumped so browsers holding an older saved choice pick up the new defaults
// (Rose & Rye Bakery business owner) on their next visit.
export const NAVIGATION_PREFERENCES_STORAGE_KEY = "sage-navigation-preferences-v5";

const DEFAULT_PREFERENCES: NavigationPreferences = {
  mode: DEFAULT_NAVIGATION_MODE,
  audience: DEFAULT_NAVIGATION_AUDIENCE,
  selectedAppId: null,
  selectedClientId: null,
  persona: DEFAULT_PROTOTYPE_PERSONA,
};

function isNavigationAudience(value: unknown): value is NavigationAudience {
  return value === "business-owner" || value === "accountant";
}

function isSelectedAppId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function readPreferences(): NavigationPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;

  try {
    const stored = window.localStorage.getItem(NAVIGATION_PREFERENCES_STORAGE_KEY);
    if (!stored) return DEFAULT_PREFERENCES;

    const parsed = JSON.parse(stored) as Partial<NavigationPreferences>;
    return {
      mode: isNavigationMode(parsed.mode) ? parsed.mode : DEFAULT_NAVIGATION_MODE,
      audience: isNavigationAudience(parsed.audience)
        ? parsed.audience
        : DEFAULT_NAVIGATION_AUDIENCE,
      selectedAppId: isSelectedAppId(parsed.selectedAppId) ? parsed.selectedAppId : null,
      selectedClientId: isAccountantClientId(parsed.selectedClientId) ? parsed.selectedClientId : null,
      persona: isPrototypePersona(parsed.persona) ? parsed.persona : DEFAULT_PROTOTYPE_PERSONA,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

let navigationPreferences = readPreferences();
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== NAVIGATION_PREFERENCES_STORAGE_KEY) return;
  navigationPreferences = readPreferences();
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
  return navigationPreferences;
}

function updatePreferences(partial: Partial<NavigationPreferences>) {
  navigationPreferences = { ...navigationPreferences, ...partial };

  try {
    window.localStorage.setItem(
      NAVIGATION_PREFERENCES_STORAGE_KEY,
      JSON.stringify(navigationPreferences),
    );
  } catch {
    // PROTOTYPE: keep the in-memory selection when storage is unavailable.
  }

  emitChange();
}

/** Persistent prototype preference shared by the settings page and product shell. */
export function useNavigationPreferences() {
  const preferences = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_PREFERENCES);

  const setMode = useCallback((mode: NavigationMode) => {
    updatePreferences({ mode });
  }, []);

  const setAudience = useCallback((audience: NavigationAudience) => {
    updatePreferences({
      audience,
      selectedAppId: audience === "accountant" ? "client-management" : null,
      selectedClientId: null,
    });
  }, []);

  const setSelectedAppId = useCallback((selectedAppId: string) => {
    updatePreferences({ selectedAppId });
  }, []);

  const setSelectedClientId = useCallback((selectedClientId: string | null) => {
    updatePreferences({ selectedClientId });
  }, []);

  const clearSelectedClient = useCallback(() => {
    updatePreferences({ selectedClientId: null });
  }, []);

  /**
   * PROTOTYPE ONLY — apply a whole persona in one write, so the nav style,
   * audience, rail app and selected client all change together.
   */
  const applyPersona = useCallback((persona: PrototypePersona) => {
    const preset = PROTOTYPE_PERSONA_PRESETS[persona];
    updatePreferences({
      persona,
      mode: preset.mode,
      audience: preset.audience,
      selectedAppId: preset.selectedAppId,
      selectedClientId: preset.selectedClientId,
    });
  }, []);

  return {
    ...preferences,
    setMode,
    setAudience,
    setSelectedAppId,
    setSelectedClientId,
    clearSelectedClient,
    applyPersona,
  };
}
