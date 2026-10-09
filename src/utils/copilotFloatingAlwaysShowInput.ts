/** Floating mode — keep the ask field open by default, collapse on scroll down. */
export type CopilotFloatingAlwaysShowInput = boolean;

const STORAGE_KEY = "sage-copilot-floating-always-show-input";
export const COPILOT_FLOATING_ALWAYS_SHOW_INPUT_CHANGE_EVENT =
  "sage-copilot-floating-always-show-input-change";

export function readCopilotFloatingAlwaysShowInput(
  fallback: CopilotFloatingAlwaysShowInput = false,
): CopilotFloatingAlwaysShowInput {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "true") return true;
    if (raw === "false") return false;
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeCopilotFloatingAlwaysShowInput(
  enabled: CopilotFloatingAlwaysShowInput,
): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // PROTOTYPE: ignore quota / private-mode failures — in-memory state still works.
  }
  window.dispatchEvent(
    new CustomEvent(COPILOT_FLOATING_ALWAYS_SHOW_INPUT_CHANGE_EVENT, {
      detail: { enabled },
    }),
  );
}
