import { describe, expect, it } from "vitest";
import { chordFromEvent, chordsMatch, keyFromKeyboardEvent } from "./keyboardShortcuts";

function keyEvent(partial: Partial<KeyboardEvent> & { code: string; key: string }): KeyboardEvent {
  return {
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    ...partial,
  } as KeyboardEvent;
}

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
