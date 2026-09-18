// MOCK DATA — replace with real API responses / product taxonomy

/**
 * For you filter themes — agnostic accounting areas (not individual task titles).
 * Think of these like Figma’s layer groups: toggle a group to show or hide related work.
 */
export type AgentHubFeedTaskThemeId =
  | "sales"
  | "purchases"
  | "vat"
  | "banking"
  | "payroll";

export const AGENT_HUB_FEED_TASK_THEMES: {
  id: AgentHubFeedTaskThemeId;
  label: string;
}[] = [
  { id: "sales", label: "Sales" },
  { id: "purchases", label: "Purchases" },
  { id: "vat", label: "VAT" },
  { id: "banking", label: "Banking" },
  { id: "payroll", label: "Payroll" },
];

/**
 * Maps For you pods and task ids to one or more themes.
 * Multi-theme items (e.g. morning bookkeeping) stay visible if any mapped theme is selected.
 */
export const AGENT_HUB_FEED_ITEM_THEMES: Record<string, readonly AgentHubFeedTaskThemeId[]> = {
  // Priority pods — July target business feed (four tasks)
  "feed-hsbc-reconnect": ["banking"],
  "feed-jennifer-hall-reminder": ["sales"],
  "feed-mtd-update": ["vat"],
  "feed-bank-transactions-review": ["banking"],
  "feed-approve-supplier-bill": ["purchases"],
  "feed-send-draft-invoice": ["sales"],
  "feed-vat-return-check": ["vat"],
  // Legacy pod ids (other surfaces)
  "v2-daily-briefing": ["sales", "purchases", "vat", "banking"],
  "v2-vat-return": ["vat"],
  "v3-morning-admin": ["sales", "purchases", "banking"],
  "v2-bank-transaction-review": ["banking"],
  "v3-supplier-bank": ["purchases"],
  "v3-vat-registration-threshold": ["vat"],
  "rose-priya-vat-reply": ["vat"],
  "task-1": ["sales", "purchases", "vat", "banking"],

  // Task tiles / activity counterparts that may appear in the feed
  "task-canny-cakes-invoice": ["sales"],
  "task-4": ["sales"],
  "task-belmont-quote-sent": ["sales"],
  "task-paying-suppliers": ["purchases"],
  "task-7": ["purchases"],
  "task-van-insurance": ["purchases"],
  "task-2": ["vat"],
  "task-5": ["vat"],
  "task-6": ["vat"],
  "task-bank-feed-auto-coded": ["banking"],
  "task-10": ["banking"],
  "task-8": ["payroll"],
  "task-9": ["payroll"],
  "task-11": ["payroll"],
};

/** Themes for a pod or task id — empty means uncategorised (always shown). */
export function getAgentHubFeedItemThemes(
  itemId: string,
): readonly AgentHubFeedTaskThemeId[] {
  return AGENT_HUB_FEED_ITEM_THEMES[itemId] ?? [];
}

/**
 * Visible when at least one of the item’s themes is selected.
 * Uncategorised items stay visible so the filter never orphans unknown work.
 */
export function isAgentHubFeedItemVisibleForThemes(
  itemId: string,
  selectedThemeIds: ReadonlySet<string>,
): boolean {
  const themes = getAgentHubFeedItemThemes(itemId);
  if (themes.length === 0) return true;
  return themes.some((themeId) => selectedThemeIds.has(themeId));
}
