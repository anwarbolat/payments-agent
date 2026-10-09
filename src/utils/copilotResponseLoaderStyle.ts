/** How Copilot shows the wait indicator before a reply. */
export type CopilotResponseLoaderStyle = "gif" | "dots";

export const COPILOT_RESPONSE_LOADER_STYLES = ["gif", "dots"] as const;

const STORAGE_KEY = "sage-copilot-response-loader-style";
/** Legacy boolean toggle from the first experimental loader experiment. */
const LEGACY_STORAGE_KEY = "sage-experimental-copilot-loader";
export const COPILOT_RESPONSE_LOADER_STYLE_CHANGE_EVENT =
  "sage-copilot-response-loader-style-change";

export function isCopilotResponseLoaderStyle(
  value: unknown,
): value is CopilotResponseLoaderStyle {
  return value === "gif" || value === "dots";
}

function migrateLegacyPreference(): CopilotResponseLoaderStyle | null {
  try {
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy === null) return null;
    return legacy === "true" ? "dots" : "gif";
  } catch {
    return null;
  }
}

export function readCopilotResponseLoaderStyle(
  fallback: CopilotResponseLoaderStyle = "dots",
): CopilotResponseLoaderStyle {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Retired “orb” preference maps to the default dots loader.
    if (raw === "orb") {
      writeCopilotResponseLoaderStyle("dots");
      return "dots";
    }
    if (raw !== null && isCopilotResponseLoaderStyle(raw)) {
      return raw;
    }
    const migrated = migrateLegacyPreference();
    if (migrated) {
      writeCopilotResponseLoaderStyle(migrated);
      return migrated;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeCopilotResponseLoaderStyle(
  style: CopilotResponseLoaderStyle,
): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, style);
  } catch {
    // PROTOTYPE: ignore quota / private-mode failures — in-memory state still works.
  }
  window.dispatchEvent(
    new CustomEvent(COPILOT_RESPONSE_LOADER_STYLE_CHANGE_EVENT, {
      detail: { style },
    }),
  );
}

export function copilotResponseLoaderStyleLabel(
  style: CopilotResponseLoaderStyle,
): string {
  switch (style) {
    case "gif":
      return "Sparkle";
    case "dots":
      return "Dot circle";
  }
}
