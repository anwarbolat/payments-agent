import { describe, expect, it } from "vitest";
import {
  buildDeferredCopilotOpenLocationState,
  DEFERRED_COPILOT_OPEN_STATE_KEY,
  readDeferredCopilotOpenPayload,
} from "./deferredCopilotOpen";

describe("deferredCopilotOpen", () => {
  it("round-trips a task payload through location state", () => {
    const state = buildDeferredCopilotOpenLocationState({
      task: {
        id: "feed-bank-transactions-review",
        title: "Reviewed transactions",
        timestamp: "09:00",
        daysAgo: 0,
        lastMessage: "28 transactions this week.",
        status: "attention",
      },
      returnPath: "/bank/transactions?tab=posted&status=completed",
    });

    expect(state[DEFERRED_COPILOT_OPEN_STATE_KEY]?.task.id).toBe(
      "feed-bank-transactions-review",
    );
    expect(readDeferredCopilotOpenPayload(state)?.returnPath).toContain(
      "status=completed",
    );
  });

  it("returns null for missing or incomplete state", () => {
    expect(readDeferredCopilotOpenPayload(null)).toBeNull();
    expect(readDeferredCopilotOpenPayload({})).toBeNull();
    expect(
      readDeferredCopilotOpenPayload({
        [DEFERRED_COPILOT_OPEN_STATE_KEY]: { task: { title: "Only title" } },
      }),
    ).toBeNull();
  });
});
