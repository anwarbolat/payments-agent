export type ActivityActorTabId = "all" | "copilot" | "you" | "team";

export const ACTIVITY_TABS = [
  { id: "all", label: "All", panelId: "activity-panel-all" },
  { id: "copilot", label: "Copilot", panelId: "activity-panel-copilot" },
  { id: "you", label: "You", panelId: "activity-panel-you" },
  { id: "team", label: "Team", panelId: "activity-panel-team" },
] as const satisfies ReadonlyArray<{
  id: ActivityActorTabId;
  label: string;
  panelId: string;
}>;

export const ACTIVITY_PAGE = {
  title: "Activity",
  description:
    "An audit of work completed by you, your team, and Sage Copilot.",
  highlightedRowCount: 4,
  pageSize: 10,
  searchAriaLabel: "Search activity",
  filterAriaLabel: "Filter activity",
} as const;

export const ACTIVITY_PAGE_SIZE_OPTIONS = [
  { id: "10", name: "10" },
  { id: "25", name: "25" },
  { id: "50", name: "50" },
] as const;

export type ActivityTimeFilterId = "all" | "today" | "yesterday" | "last-7" | "last-30";

export const ACTIVITY_TIME_FILTER_OPTIONS: ReadonlyArray<{
  id: ActivityTimeFilterId;
  label: string;
}> = [
  { id: "all", label: "All time" },
  { id: "today", label: "Today" },
  { id: "yesterday", label: "Yesterday" },
  { id: "last-7", label: "Last 7 days" },
  { id: "last-30", label: "Last 30 days" },
];
