export const BUSINESS_FEED_V2_SECTION_IDS = ["copilot", "for-you", "snapshot"] as const;

export type BusinessFeedV2SectionId = (typeof BUSINESS_FEED_V2_SECTION_IDS)[number];

export type BusinessFeedV2SectionVisibility = Record<BusinessFeedV2SectionId, boolean>;

export const BUSINESS_FEED_V2_SECTIONS: ReadonlyArray<{
  id: BusinessFeedV2SectionId;
  label: string;
}> = [
  { id: "copilot", label: "Ask Copilot" },
  { id: "for-you", label: "For you" },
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
