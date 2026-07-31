// MOCK DATA — replace with real API responses

import type { AgentHubTask, AgentHubTaskSection } from "./agentHubData";
import { formatClockTimeMinutesBefore } from "../utils/mockDates";
import { formatTimeOfDayAdminPodTitle } from "../utils/timeOfDayGreeting";

/** v3 Latest activity rail — fixed order (newest at top), six items */
export const AGENT_HUB_V3_LATEST_ACTIVITY_TASK_IDS = [
  "task-v3-morning-admin-activity",
  "task-canny-cakes-invoice",
  "task-belmont-quote-sent",
  "task-8",
  "task-bank-feed-auto-coded",
  "task-7",
] as const;

/** Top Latest activity row — shows as “just finished” relative to feed load */
export const AGENT_HUB_V3_LATEST_ACTIVITY_FRESHNESS_TASK_ID = "task-v3-morning-admin-activity";
export const AGENT_HUB_V3_LATEST_ACTIVITY_FRESHNESS_MINUTES_BEFORE = 2;

export function buildAgentHubV3LatestActivityTasks(
  sections: AgentHubTaskSection[],
  /** Anchor for the newest activity timestamp (typically Business feed mount time) */
  referenceTime: Date = new Date(),
): AgentHubTask[] {
  const byId = new Map(
    sections.flatMap((section) => section.tasks).map((task) => [task.id, task]),
  );

  // Action conversations replace the feed while they are open, so the rail is
  // not visible until the user closes the workspace. Include stored action
  // tasks regardless of the close-status render timing; this keeps the newly
  // launched conversation recoverable as soon as the feed returns.
  const recentActionTasks = sections
    .flatMap((section) => section.tasks)
    .filter((task) => task.id.startsWith("task-action-"))
    .sort((a, b) => (b.lastActivityAt ?? 0) - (a.lastActivityAt ?? 0));

  const fixedTasks = AGENT_HUB_V3_LATEST_ACTIVITY_TASK_IDS.map((id) => byId.get(id))
    .filter((task): task is AgentHubTask => task != null)
    .map((task) => {
      if (task.id !== AGENT_HUB_V3_LATEST_ACTIVITY_FRESHNESS_TASK_ID) {
        return task;
      }

      return {
        ...task,
        title: formatTimeOfDayAdminPodTitle(referenceTime),
        timestamp: formatClockTimeMinutesBefore(
          AGENT_HUB_V3_LATEST_ACTIVITY_FRESHNESS_MINUTES_BEFORE,
          referenceTime,
        ),
      };
    });

  return [...recentActionTasks, ...fixedTasks].slice(
    0,
    AGENT_HUB_V3_LATEST_ACTIVITY_TASK_IDS.length,
  );
}
