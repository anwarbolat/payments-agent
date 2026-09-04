import type { ActivityActorTabId, ActivityTimeFilterId } from "../data/activityPageData";
import {
  getAgentHubTimeBucketId,
  type AgentHubTask,
  type AgentHubTaskSection,
} from "../data/agentHubData";

export type ActivityListFilters = {
  timePeriod: ActivityTimeFilterId;
};

export function createEmptyActivityListFilters(): ActivityListFilters {
  return { timePeriod: "all" };
}

export function cloneActivityListFilters(filters: ActivityListFilters): ActivityListFilters {
  return { ...filters };
}

export function countActiveActivityListFilters(filters: ActivityListFilters): number {
  return filters.timePeriod === "all" ? 0 : 1;
}

function parseClockMinutes(timestamp: string): number {
  const match = timestamp.match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
  if (!match) return -1;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toLowerCase();
  if (period === "pm" && hours < 12) hours += 12;
  if (period === "am" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function getActivityActorLabel(task: AgentHubTask): string {
  if (task.actionedBy) return task.actionedBy.label;
  return "Copilot";
}

export function getActivityActorTab(task: AgentHubTask): Exclude<ActivityActorTabId, "all"> {
  const actor = task.actionedBy;
  if (!actor || actor.type === "copilot") return "copilot";
  if (actor.type === "user" && actor.label === "You") return "you";
  return "team";
}

export function flattenCompletedActivityTasks(sections: AgentHubTaskSection[]): AgentHubTask[] {
  return sections
    .flatMap((section) => section.tasks)
    .filter((task) => task.status === "completed" && !task.pinned && !task.snoozed)
    .sort((left, right) => {
      const leftDays = left.daysAgo ?? 999;
      const rightDays = right.daysAgo ?? 999;
      if (leftDays !== rightDays) return leftDays - rightDays;

      const leftActivity = left.lastActivityAt ?? -1;
      const rightActivity = right.lastActivityAt ?? -1;
      if (leftActivity !== rightActivity) return rightActivity - leftActivity;

      return parseClockMinutes(right.timestamp) - parseClockMinutes(left.timestamp);
    });
}

export function activityMatchesActorTab(task: AgentHubTask, tab: ActivityActorTabId): boolean {
  if (tab === "all") return true;
  return getActivityActorTab(task) === tab;
}

export function activityMatchesTimeFilter(
  task: AgentHubTask,
  timePeriod: ActivityTimeFilterId,
): boolean {
  if (timePeriod === "all") return true;

  const daysAgo = task.daysAgo ?? 999;
  const bucket = getAgentHubTimeBucketId(task);

  switch (timePeriod) {
    case "today":
      return bucket === "today";
    case "yesterday":
      return bucket === "yesterday";
    case "last-7":
      return daysAgo <= 7;
    case "last-30":
      return daysAgo <= 30;
    default:
      return true;
  }
}

export function activityMatchesSearch(task: AgentHubTask, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  const haystack = [
    task.title,
    task.lastMessage,
    getActivityActorLabel(task),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalized);
}

export function filterActivityTasks({
  tasks,
  actorTab,
  searchQuery,
  filters,
}: {
  tasks: AgentHubTask[];
  actorTab: ActivityActorTabId;
  searchQuery: string;
  filters: ActivityListFilters;
}): AgentHubTask[] {
  return tasks
    .filter((task) => activityMatchesActorTab(task, actorTab))
    .filter((task) => activityMatchesSearch(task, searchQuery))
    .filter((task) => activityMatchesTimeFilter(task, filters.timePeriod));
}

export function getActivityTabCounts(tasks: AgentHubTask[]) {
  return ACTIVITY_TAB_COUNT_IDS.reduce(
    (counts, tabId) => {
      counts[tabId] = tasks.filter((task) => activityMatchesActorTab(task, tabId)).length;
      return counts;
    },
    {} as Record<ActivityActorTabId, number>,
  );
}

const ACTIVITY_TAB_COUNT_IDS = ["all", "copilot", "you", "team"] as const;
