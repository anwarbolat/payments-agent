/**
 * uifork persists values with JSON.stringify. Older/manual entries sometimes
 * store plain strings (e.g. v3), which makes ForkedComponent throw on parse
 * and leaves the app on a blank screen after the splash.
 */
export function migrateUiforkLocalStorage(): void {
  if (typeof window === "undefined") return;

  // Design playground default — keep the widget anchored bottom-right.
  window.localStorage.setItem("uifork-position", JSON.stringify("bottom-right"));

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith("uifork-")) continue;

    const raw = window.localStorage.getItem(key);
    if (!raw) continue;

    try {
      JSON.parse(raw);
    } catch {
      window.localStorage.setItem(key, JSON.stringify(raw));
    }
  }
}
