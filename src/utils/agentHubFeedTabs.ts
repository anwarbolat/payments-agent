import type {
  AgentHubFeedTabId,
  AgentHubTodoFilterId,
} from "../data/agentHubFeedTabsData";
import {
  getAgentHubTimeBucketId,
  type AgentHubTask,
  type AgentHubTaskSection,
} from "../data/agentHubData";

function flattenTasks(sections: AgentHubTaskSection[]): AgentHubTask[] {
  return sections.flatMap((section) => section.tasks);
}

const TIME_BUCKETS = [
  { id: "today", title: "Today" },
  { id: "yesterday", title: "Yesterday" },
  { id: "last-week", title: "Last week" },
  { id: "this-month", title: "This month" },
  { id: "last-month", title: "Last month" },
] as const;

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

/** Rebuild Today → Last month from a flat task list (ignores Pin grouping). */
function tasksAsTimeBucketSections(tasks: AgentHubTask[]): AgentHubTaskSection[] {
  return TIME_BUCKETS.map((bucket) => ({
    id: bucket.id,
    title: bucket.title,
    tasks: tasks
      .filter((task) => getAgentHubTimeBucketId(task) === bucket.id)
      .sort((a, b) => {
        if (bucket.id === "today") {
          const aActivity = a.lastActivityAt ?? -1;
          const bActivity = b.lastActivityAt ?? -1;
          if (aActivity !== bActivity) return bActivity - aActivity;
          return parseClockMinutes(b.timestamp) - parseClockMinutes(a.timestamp);
        }
        return (a.daysAgo ?? 0) - (b.daysAgo ?? 0);
      }),
  })).filter((section) => section.tasks.length > 0);
}

function singleBucketSection(
  id: string,
  title: string,
  tasks: AgentHubTask[],
): AgentHubTaskSection[] {
  if (tasks.length === 0) return [];
  return [{ id, title, tasks }];
}

/**
 * v2 feed — To do = attention (work), Activity = completed history.
 * Pinned / Snoozed are filters within To do, not primary tabs.
 */
export function filterAgentHubSectionsForFeedTab(
  sections: AgentHubTaskSection[],
  tab: AgentHubFeedTabId,
  todoFilter: AgentHubTodoFilterId = "all",
): AgentHubTaskSection[] {
  const allTasks = flattenTasks(sections);

  if (tab === "activity") {
    // History only — factual outcomes, not unfinished recommendations
    return tasksAsTimeBucketSections(
      allTasks.filter(
        (task) => task.status === "completed" && !task.pinned && !task.snoozed,
      ),
    );
  }

  // To do
  switch (todoFilter) {
    case "pinned":
      return singleBucketSection(
        "feed-pinned",
        "Pinned",
        allTasks.filter((task) => task.pinned),
      );
    case "snoozed":
      return singleBucketSection(
        "feed-snoozed",
        "Snoozed",
        allTasks.filter((task) => task.snoozed),
      );
    case "all":
    default:
      // Needs attention, still in the active queue (not deferred).
      // Pinned to-dos stay in All — pin is a marker, not a separate destination.
      return tasksAsTimeBucketSections(
        allTasks.filter(
          (task) => task.status === "attention" && !task.snoozed,
        ),
      );
  }
}

/** v2: one continuous list on To do (All); Activity keeps time-bucket headings */
export function collapseAgentHubFeedSections(
  sections: AgentHubTaskSection[],
  tab: AgentHubFeedTabId,
  todoFilter: AgentHubTodoFilterId = "all",
): AgentHubTaskSection[] {
  if (tab === "activity" || sections.length === 0) {
    return sections;
  }

  if (todoFilter === "pinned" || todoFilter === "snoozed") {
    return sections;
  }

  const viewAllSource = [...sections].reverse().find((section) => section.viewAllLabel);
  const tasks = sections.flatMap((section) => section.tasks);
  if (tasks.length === 0) return [];

  return [
    {
      id: "feed-stream",
      title: "To do",
      tasks,
      viewAllLabel: viewAllSource?.viewAllLabel,
      viewAllPath: viewAllSource?.viewAllPath,
    },
  ];
}

export function getAgentHubFeedTabEmptyMessage(
  tab: AgentHubFeedTabId,
  todoFilter: AgentHubTodoFilterId = "all",
): string {
  if (tab === "activity") {
    return "No recent activity yet — completed work will show up here.";
  }

  switch (todoFilter) {
    case "pinned":
      return "Pin items from To do to keep them here.";
    case "snoozed":
      return "Snoozed items will show up here until they’re due again.";
    case "all":
    default:
      return "Nothing to do right now — you’re up to date.";
  }
}

/** Drop tasks by id from each section (empty sections removed). */
export function omitAgentHubTasksFromSections(
  sections: AgentHubTaskSection[],
  excludedTaskIds: readonly string[],
): AgentHubTaskSection[] {
  if (excludedTaskIds.length === 0) return sections;
  const excluded = new Set(excludedTaskIds);
  return sections
    .map((section) => ({
      ...section,
      tasks: section.tasks.filter((task) => !excluded.has(task.id)),
    }))
    .filter((section) => section.tasks.length > 0);
}
