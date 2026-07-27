/** Business feed v2 — primary destinations between composer and lists */

/** v3 — section heading above priority pod and attention list */
export const AGENT_HUB_FEED_SECTION_FOR_YOU = "For you";

export type AgentHubFeedTabId = "todo" | "activity";

/** Filters within To do — not top-level destinations */
export type AgentHubTodoFilterId = "all" | "pinned" | "snoozed";

export const AGENT_HUB_FEED_TABS: {
  id: AgentHubFeedTabId;
  label: string;
  panelId: string;
}[] = [
  { id: "todo", label: "To do", panelId: "agent-hub-feed-panel-todo" },
  { id: "activity", label: "Activity", panelId: "agent-hub-feed-panel-activity" },
];

export const AGENT_HUB_TODO_FILTERS: {
  id: AgentHubTodoFilterId;
  label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "pinned", label: "Pinned" },
  { id: "snoozed", label: "Snoozed" },
];

/** v3 For you stream — covered by the priority pod or omitted from this IA */
export const AGENT_HUB_FEED_V3_EXCLUDED_TASK_IDS = [
  "task-1",
  "task-2",
  "task-4",
  "task-canny-cakes-invoice",
] as const;

/** v1 baseline — morning admin and sent-quote history are v3 For you / Latest activity only */
export const AGENT_HUB_FEED_V1_EXCLUDED_TASK_IDS = [
  "task-v3-morning-admin-activity",
  "task-belmont-quote-sent",
] as const;

/** v3 Latest activity rail — same stories must not repeat For you priority pods */
export const AGENT_HUB_FEED_V3_ACTIVITY_EXCLUDED_TASK_IDS = [
  "task-5",
  "task-paying-suppliers",
  "task-6",
] as const;
