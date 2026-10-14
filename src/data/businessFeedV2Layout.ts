export const BUSINESS_FEED_V2_SECTION_IDS = ["copilot", "for-you", "snapshot"] as const;

export type BusinessFeedV2SectionId = (typeof BUSINESS_FEED_V2_SECTION_IDS)[number];

export type BusinessFeedV2SectionVisibility = Record<BusinessFeedV2SectionId, boolean>;

/** Overview — priority tasks selected for the user (subset of the full feed at `/feed`). */
export const BUSINESS_FEED_V2_PRIORITY_SECTION_TITLE = "Business Feed";

/** Shown under the For you heading on Overview (v2). */
export const BUSINESS_FEED_V2_PRIORITY_SECTION_LEAD =
  "Important deadlines and work that need your attention.";

export const BUSINESS_FEED_V2_SNAPSHOT_SECTION_TITLE = "Business snapshot";

/** Shown under the Business snapshot heading on Overview (v2). */
export const BUSINESS_FEED_V2_SNAPSHOT_SECTION_LEAD =
  "Your business performance at a glance.";

export const BUSINESS_FEED_V2_PRIORITY_SECTION_EMPTY =
  "Nothing needs your attention in your feed right now.";

export const BUSINESS_FEED_V2_PRIORITY_RAIL_ARIA =
  "Priority items from your business feed";

export const BUSINESS_FEED_V2_VIEW_FEED_LABEL = "View Business Feed";

export const BUSINESS_FEED_V2_PRIORITY_LOADING_ARIA =
  "Loading business feed priorities";

export const BUSINESS_FEED_V2_SECTIONS: ReadonlyArray<{
  id: BusinessFeedV2SectionId;
  label: string;
}> = [
  { id: "copilot", label: "Ask Copilot" },
  { id: "for-you", label: BUSINESS_FEED_V2_PRIORITY_SECTION_TITLE },
  { id: "snapshot", label: "Business snapshot" },
];

export const DEFAULT_BUSINESS_FEED_V2_SECTION_ORDER: readonly BusinessFeedV2SectionId[] = [
  "copilot",
  "for-you",
  "snapshot",
];

export const DEFAULT_BUSINESS_FEED_V2_SECTION_VISIBILITY: BusinessFeedV2SectionVisibility = {
  copilot: true,
  "for-you": true,
  snapshot: true,
};
