/**
 * PROTOTYPE: open the Split transaction workspace from Copilot (or other chrome)
 * without navigating the chat away. Prefer an in-page listener; fall back to
 * location state when landing on Transactions.
 */

export const OPEN_SPLIT_WORKSPACE_EVENT = "sbc:open-split-workspace";
export const OPEN_SPLIT_LOCATION_STATE_KEY = "openSplitTransactionId";

export type OpenSplitWorkspaceDetail = {
  /** Sole-trader / bank transaction id. Omit to pick a sensible default. */
  transactionId?: string;
};

export function requestOpenSplitWorkspace(detail: OpenSplitWorkspaceDetail = {}) {
  window.dispatchEvent(
    new CustomEvent<OpenSplitWorkspaceDetail>(OPEN_SPLIT_WORKSPACE_EVENT, { detail }),
  );
}

export function readOpenSplitTransactionId(state: unknown): string | null {
  if (!state || typeof state !== "object") return null;
  const value = (state as Record<string, unknown>)[OPEN_SPLIT_LOCATION_STATE_KEY];
  if (typeof value !== "string" || !value.trim()) return null;
  return value.trim();
}
