import { describe, expect, it } from "vitest";
import {
  chordFromEvent,
  chordsMatch,
  compactNavLabelWithShortcut,
  formatShortcut,
  getShortcut,
  keyFromKeyboardEvent,
  SHORTCUT_COMMANDS,
  shortcutCommandIdForNavPath,
} from "./keyboardShortcuts";

function keyEvent(partial: Partial<KeyboardEvent> & { code: string; key: string }): KeyboardEvent {
  return {
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    ...partial,
  } as KeyboardEvent;
}

describe("shortcutCommandIdForNavPath", () => {
  it("maps primary nav routes to shortcut commands", () => {
    expect(shortcutCommandIdForNavPath("/")).toBe("go-home");
    expect(shortcutCommandIdForNavPath("/invoices")).toBe("go-invoices");
    expect(shortcutCommandIdForNavPath("/bank/transactions")).toBe("go-transactions");
    expect(shortcutCommandIdForNavPath("/payments")).toBe("go-payments");
    expect(shortcutCommandIdForNavPath("/setup-guide")).toBe("go-setup-guide");
  });
});

describe("SHORTCUT_COMMANDS defaults", () => {
  it("assigns a unique mod+alt letter to each navigation shortcut", () => {
    const signatures = SHORTCUT_COMMANDS.filter((command) => command.group === "Navigate")
      .map((command) => command.defaultShortcut)
      .filter(Boolean)
      .map((chord) => `${chord!.modifiers.slice().sort().join("+")}+${chord!.key}`);

    expect(new Set(signatures).size).toBe(signatures.length);
  });
});

describe("compactNavLabelWithShortcut", () => {
  it("appends the formatted shortcut in icons-only mode", () => {
    const homeCommand = SHORTCUT_COMMANDS.find((command) => command.id === "go-home");
    expect(homeCommand).toBeDefined();
    const shortcut = formatShortcut(getShortcut(homeCommand!, {}));

    expect(
      compactNavLabelWithShortcut("Feed", {
        path: "/",
        iconsOnly: true,
        assignments: {},
      }),
    ).toBe(`Feed [${shortcut}]`);
  });

  it("leaves the label unchanged when not icons-only", () => {
    expect(
      compactNavLabelWithShortcut("Feed", {
        path: "/",
        iconsOnly: false,
        assignments: {},
      }),
    ).toBe("Feed");
  });
});

describe("keyFromKeyboardEvent", () => {
  it("uses the physical key code for letter keys", () => {
    expect(keyFromKeyboardEvent(keyEvent({ code: "KeyH", key: "˙" }))).toBe("H");
    expect(keyFromKeyboardEvent(keyEvent({ code: "KeyI", key: "⁄" }))).toBe("I");
  });

  it("maps punctuation keys from code", () => {
    expect(keyFromKeyboardEvent(keyEvent({ code: "Comma", key: "≤" }))).toBe(",");
    expect(keyFromKeyboardEvent(keyEvent({ code: "Slash", key: "?" }))).toBe("/");
  });
});

describe("chordFromEvent", () => {
  it("detects mod+alt navigation shortcuts from physical keys", () => {
    expect(
      chordFromEvent(
        keyEvent({ code: "KeyH", key: "˙", metaKey: true, altKey: true }),
      ),
    ).toEqual({ key: "H", modifiers: ["mod", "alt"] });
  });

  it("detects mod search shortcuts", () => {
    expect(
      chordFromEvent(
        keyEvent({ code: "KeyK", key: "k", metaKey: true }),
      ),
    ).toEqual({ key: "K", modifiers: ["mod"] });
  });

  it("detects mod+alt copilot shortcuts", () => {
    expect(
      chordFromEvent(
        keyEvent({ code: "KeyA", key: "å", metaKey: true, altKey: true }),
      ),
    ).toEqual({ key: "A", modifiers: ["mod", "alt"] });
  });

  it("matches stored chords regardless of modifier order", () => {
    expect(
      chordsMatch(
        { key: "H", modifiers: ["mod", "alt"] },
        { key: "H", modifiers: ["alt", "mod"] },
      ),
    ).toBe(true);
  });
});
