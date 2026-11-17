/**
 * uifork persists values with JSON.stringify. Older/manual entries sometimes
 * store plain strings (e.g. v3), which makes ForkedComponent throw on parse
 * and leaves the app on a blank screen after the splash.
 */
const BUSINESS_FEED_UIFORK_STORAGE_KEY = "uifork-component-BusinessFeed";
const BUSINESS_FEED_UIFORK_VERSIONS = ["v1", "v2"] as const;
const LEGACY_HELP_IN_COPILOT_UIFORK_STORAGE_KEY = "uifork-component-AskSageChatView";
const HELP_IN_COPILOT_UIFORK_STORAGE_KEY = "uifork-component-HelpInCopilot";

function readUiforkStoredValue(key: string): string | null {
  const raw = window.localStorage.getItem(key);
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "string" ? parsed : null;
  } catch {
    return raw;
  }
}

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

  const businessFeedVersion = readUiforkStoredValue(BUSINESS_FEED_UIFORK_STORAGE_KEY);
  if (!businessFeedVersion || businessFeedVersion === "v1") {
    window.localStorage.setItem(BUSINESS_FEED_UIFORK_STORAGE_KEY, JSON.stringify("v2"));
  } else if (
    !BUSINESS_FEED_UIFORK_VERSIONS.includes(
      businessFeedVersion as (typeof BUSINESS_FEED_UIFORK_VERSIONS)[number],
    )
  ) {
    window.localStorage.setItem(BUSINESS_FEED_UIFORK_STORAGE_KEY, JSON.stringify("v2"));
  }

  // Preserve the selected Help variant after its reviewer-facing UIFork name changed.
  const savedHelpVersion = readUiforkStoredValue(HELP_IN_COPILOT_UIFORK_STORAGE_KEY);
  const legacyHelpVersion = readUiforkStoredValue(LEGACY_HELP_IN_COPILOT_UIFORK_STORAGE_KEY);
  if (!savedHelpVersion && legacyHelpVersion) {
    window.localStorage.setItem(
      HELP_IN_COPILOT_UIFORK_STORAGE_KEY,
      JSON.stringify(legacyHelpVersion),
    );
  }
}
