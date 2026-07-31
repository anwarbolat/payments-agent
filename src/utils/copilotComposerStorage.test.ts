import { describe, expect, it } from "vitest";
import {
  createDefaultComposerPersistedState,
  parseStoredEnvelope,
  recordActionUsed,
  togglePinnedAction,
} from "./copilotComposerStorage";

describe("copilotComposerStorage", () => {
  it("returns defaults when stored JSON is invalid", () => {
    const parsed = parseStoredEnvelope(null);
    expect(parsed.workflows.length).toBeGreaterThan(0);
    expect(parsed.pinnedActionIds).toContain("chase-overdue");
  });

  it("deduplicates pinned and recent action ids when parsing", () => {
    const parsed = parseStoredEnvelope({
      version: 1,
      state: {
        pinnedActionIds: ["create-invoice", "create-invoice"],
        recentActionIds: ["chase-overdue", "chase-overdue", "create-quote"],
        workflows: [],
      },
    });

    expect(parsed.pinnedActionIds).toEqual(["create-invoice"]);
    expect(parsed.recentActionIds).toEqual(["chase-overdue", "create-quote"]);
    expect(parsed.workflows.length).toBeGreaterThan(0);
  });

  it("records recent usage with newest action first", () => {
    const base = {
      ...createDefaultComposerPersistedState(),
      lastUsedAtByActionId: {},
    };
    const afterFirst = recordActionUsed(base, "create-invoice", "2026-07-30T10:00:00.000Z");
    const afterSecond = recordActionUsed(afterFirst, "chase-overdue", "2026-07-30T11:00:00.000Z");

    expect(afterSecond.recentActionIds.slice(0, 2)).toEqual(["chase-overdue", "create-invoice"]);
    expect(afterSecond.lastUsedAtByActionId["chase-overdue"]).toBe("2026-07-30T11:00:00.000Z");
  });

  it("toggles pinned actions", () => {
    const base = {
      ...createDefaultComposerPersistedState(),
      lastUsedAtByActionId: {},
    };
    const pinned = togglePinnedAction(base, "report-pl");
    expect(pinned.pinnedActionIds).toContain("report-pl");
    const unpinned = togglePinnedAction(pinned, "report-pl");
    expect(unpinned.pinnedActionIds).not.toContain("report-pl");
  });
});
