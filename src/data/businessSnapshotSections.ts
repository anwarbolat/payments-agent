export const BUSINESS_SNAPSHOT_SECTION_IDS = [
  "cash-forecast",
  "money-in",
  "money-out",
  "recent-payments",
  "accounts-watchlist",
  "cash-in-out",
] as const;

export type BusinessSnapshotSectionId = (typeof BUSINESS_SNAPSHOT_SECTION_IDS)[number];

export type BusinessSnapshotVisibility = Record<BusinessSnapshotSectionId, boolean>;

export const BUSINESS_SNAPSHOT_SECTIONS: ReadonlyArray<{
  id: BusinessSnapshotSectionId;
  label: string;
}> = [
  { id: "cash-forecast", label: "Cash now and forecast" },
  { id: "money-in", label: "Money in" },
  { id: "money-out", label: "Money out" },
  { id: "recent-payments", label: "Recent invoice payments" },
  { id: "accounts-watchlist", label: "Chart of accounts watchlist" },
  { id: "cash-in-out", label: "Cash in and out, last 6 months" },
];

export const DEFAULT_BUSINESS_SNAPSHOT_VISIBILITY: BusinessSnapshotVisibility = {
  "cash-forecast": true,
  "cash-in-out": true,
  "money-in": true,
  "money-out": true,
  "recent-payments": true,
  "accounts-watchlist": true,
};
