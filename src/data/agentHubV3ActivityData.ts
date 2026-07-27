// MOCK DATA — replace with real API responses

import type { AgentHubTask, AgentHubTaskSection } from "./agentHubData";

/** v3 Latest activity rail — fixed order (newest at top), six items */
export const AGENT_HUB_V3_LATEST_ACTIVITY_TASK_IDS = [
  "task-v3-morning-admin-activity",
  "task-canny-cakes-invoice",
  "task-belmont-quote-sent",
  "task-7",
  "task-8",
  "task-9",
] as const;

export function buildAgentHubV3LatestActivityTasks(
  sections: AgentHubTaskSection[],
): AgentHubTask[] {
  const byId = new Map(
    sections.flatMap((section) => section.tasks).map((task) => [task.id, task]),
  );

  return AGENT_HUB_V3_LATEST_ACTIVITY_TASK_IDS.map((id) => byId.get(id)).filter(
    (task): task is AgentHubTask => task != null,
  );
}
