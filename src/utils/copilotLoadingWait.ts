/** PROTOTYPE: extends simulated Copilot wait so designers can study loading UI. */
export type CopilotLoadingWaitMultiplier = 1 | 2 | 3;

export const COPILOT_LOADING_WAIT_MULTIPLIERS = [1, 2, 3] as const;

const STORAGE_KEY = "sage-copilot-loading-wait-multiplier";
export const COPILOT_LOADING_WAIT_CHANGE_EVENT = "sage-copilot-loading-wait-change";

/** Base phase / reply timings before the wait multiplier is applied. */
export const COPILOT_LOADING_PHASE_1_MS = 1000;
export const COPILOT_LOADING_PHASE_2_MS = 2000;
export const COPILOT_RESPONSE_WAIT_MS = 3000;
/** Open / Go to — one step, so ~⅓ of the three-phase reply wait. */
export const COPILOT_NAVIGATE_WAIT_MS = COPILOT_RESPONSE_WAIT_MS / 3;

export function isCopilotLoadingWaitMultiplier(
  value: unknown,
): value is CopilotLoadingWaitMultiplier {
  return value === 1 || value === 2 || value === 3;
}

export function readCopilotLoadingWaitMultiplier(
  fallback: CopilotLoadingWaitMultiplier = 1,
): CopilotLoadingWaitMultiplier {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return isCopilotLoadingWaitMultiplier(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeCopilotLoadingWaitMultiplier(
  multiplier: CopilotLoadingWaitMultiplier,
): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(multiplier));
  } catch {
    // PROTOTYPE: ignore quota / private-mode failures — in-memory state still works.
  }
  window.dispatchEvent(
    new CustomEvent(COPILOT_LOADING_WAIT_CHANGE_EVENT, {
      detail: { multiplier },
    }),
  );
}

export function scaleCopilotLoadingMs(
  baseMs: number,
  multiplier: CopilotLoadingWaitMultiplier = readCopilotLoadingWaitMultiplier(),
): number {
  return baseMs * multiplier;
}
