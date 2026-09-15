/** Matches ForkedComponent id — uifork stores the active Business feed version here. */
export const BUSINESS_FEED_UIFORK_STORAGE_KEY = "uifork-component-BusinessFeed";

export const BUSINESS_FEED_NAV_LABEL_V1 = "Feed";
export const BUSINESS_FEED_NAV_LABEL_V2 = "Overview";

export function getBusinessFeedNavLabelForVersion(version: string | null | undefined): string {
  return version === "v2" ? BUSINESS_FEED_NAV_LABEL_V2 : BUSINESS_FEED_NAV_LABEL_V1;
}

export function readStoredBusinessFeedUiforkVersion(): string {
  if (typeof window === "undefined") return "v1";

  const raw = window.localStorage.getItem(BUSINESS_FEED_UIFORK_STORAGE_KEY);
  if (!raw) return "v1";

  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "string" ? parsed : raw;
  } catch {
    return raw;
  }
}

export function getBusinessFeedNavLabel(): string {
  return getBusinessFeedNavLabelForVersion(readStoredBusinessFeedUiforkVersion());
}

export function resolveBusinessFeedNavItemLabel(itemId: string, defaultLabel: string): string {
  if (itemId === "business-feed") {
    return getBusinessFeedNavLabel();
  }
  return defaultLabel;
}
