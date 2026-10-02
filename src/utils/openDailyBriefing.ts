/**
 * PROTOTYPE: open the daily briefing workspace from Copilot beside the chat,
 * using the same route-content overlay pattern as Split transaction.
 *
 * Opens are deferred by a tick so React can commit the chat message first.
 * Closing (or a newer open request) cancels any pending open — otherwise a
 * leftover timer can reopen the briefing right after the user dismisses it.
 */

export const OPEN_DAILY_BRIEFING_EVENT = "sbc:open-daily-briefing";

let openSerial = 0;
let pendingOpenTimer: number | null = null;

export function cancelDailyBriefingOpen() {
  openSerial += 1;
  if (pendingOpenTimer != null) {
    window.clearTimeout(pendingOpenTimer);
    pendingOpenTimer = null;
  }
}

export function requestOpenDailyBriefing() {
  const serial = ++openSerial;
  if (pendingOpenTimer != null) {
    window.clearTimeout(pendingOpenTimer);
  }
  pendingOpenTimer = window.setTimeout(() => {
    pendingOpenTimer = null;
    if (serial !== openSerial) return;
    window.dispatchEvent(new Event(OPEN_DAILY_BRIEFING_EVENT));
  }, 0);
}
