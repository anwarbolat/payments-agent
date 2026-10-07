/** How Copilot stays available while browsing product pages. */
export type CopilotShowMode = "sidebar" | "floating";

export const COPILOT_SHOW_MODES = ["sidebar", "floating"] as const;

const STORAGE_KEY = "sage-copilot-show-mode";
export const COPILOT_SHOW_MODE_CHANGE_EVENT = "sage-copilot-show-mode-change";

export function isCopilotShowMode(value: unknown): value is CopilotShowMode {
  return value === "sidebar" || value === "floating";
}

export function readCopilotShowMode(
  fallback: CopilotShowMode = "sidebar",
): CopilotShowMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null && isCopilotShowMode(raw)) {
      return raw;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeCopilotShowMode(mode: CopilotShowMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // PROTOTYPE: ignore quota / private-mode failures — in-memory state still works.
  }
  window.dispatchEvent(
    new CustomEvent(COPILOT_SHOW_MODE_CHANGE_EVENT, {
      detail: { mode },
    }),
  );
}

export function copilotShowModeLabel(mode: CopilotShowMode): string {
  return mode === "sidebar" ? "Sidebar" : "Floating";
}
