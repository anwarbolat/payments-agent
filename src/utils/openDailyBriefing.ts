/**
 * PROTOTYPE: open the daily briefing workspace from Copilot beside the chat,
 * using the same route-content overlay pattern as Split transaction.
 *
 * Opens are deferred by a tick so React can commit the chat message first.
 * Closing (or a newer open request) cancels any pending open — otherwise a
 * leftover timer can reopen the briefing right after the user dismisses it.
 *
 * Switching chats must close the overlay unless the new thread is itself a
 * briefing — otherwise the page-level brief “sticks” onto unrelated chats.
 */

export const OPEN_DAILY_BRIEFING_EVENT = "sbc:open-daily-briefing";
export const CLOSE_DAILY_BRIEFING_EVENT = "sbc:close-daily-briefing";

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

/** Cancel any deferred open and dismiss the page-level briefing overlay. */
export function requestCloseDailyBriefing() {
  cancelDailyBriefingOpen();
  window.dispatchEvent(new Event(CLOSE_DAILY_BRIEFING_EVENT));
}
