import { describe, expect, it } from "vitest";
import {
  DEMO_AUTH_STORAGE_KEY,
  endDemoSession,
  hasDemoSession,
  startDemoSession,
} from "./demoAuthSession";

function createMemoryStorage() {
  const values = new Map<string, string>();

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

describe("demoAuthSession", () => {
  it("persists and clears the demo session flag", () => {
    const storage = createMemoryStorage();

    expect(hasDemoSession(storage)).toBe(false);

    startDemoSession(storage);
    expect(storage.getItem(DEMO_AUTH_STORAGE_KEY)).toBe("true");
    expect(hasDemoSession(storage)).toBe(true);

    endDemoSession(storage);
    expect(hasDemoSession(storage)).toBe(false);
  });

  it("does not treat other stored values as an authenticated session", () => {
    const storage = createMemoryStorage();
    storage.setItem(DEMO_AUTH_STORAGE_KEY, "false");

    expect(hasDemoSession(storage)).toBe(false);
  });
});
