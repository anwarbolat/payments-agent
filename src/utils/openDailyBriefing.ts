/**
 * PROTOTYPE: open the daily briefing workspace from Copilot beside the chat,
 * using the same route-content overlay pattern as Split transaction.
 */

export const OPEN_DAILY_BRIEFING_EVENT = "sbc:open-daily-briefing";

export function requestOpenDailyBriefing() {
  window.dispatchEvent(new Event(OPEN_DAILY_BRIEFING_EVENT));
}
