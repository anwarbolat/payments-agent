// PROTOTYPE: localStorage session flag — replace with real authentication.

export const GET_STARTED_ROUTE = "/get-started";
export const DEMO_AUTH_STORAGE_KEY = "sage-demo-authenticated";

type DemoSessionStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function getBrowserStorage(): DemoSessionStorage | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function hasDemoSession(
  storage: DemoSessionStorage | null = getBrowserStorage(),
): boolean {
  if (!storage) return false;

  try {
    return storage.getItem(DEMO_AUTH_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function startDemoSession(
  storage: DemoSessionStorage | null = getBrowserStorage(),
): void {
  try {
    storage?.setItem(DEMO_AUTH_STORAGE_KEY, "true");
  } catch {
    // The prototype can still navigate when browser storage is unavailable.
  }
}

export function endDemoSession(
  storage: DemoSessionStorage | null = getBrowserStorage(),
): void {
  try {
    storage?.removeItem(DEMO_AUTH_STORAGE_KEY);
  } catch {
    // The prototype can still return to Get started when storage is unavailable.
  }
}
