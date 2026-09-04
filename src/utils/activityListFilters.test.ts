import { describe, expect, it } from "vitest";
import { AGENT_HUB_TASK_SECTIONS } from "../data/agentHubData";
import {
  activityMatchesSearch,
  filterActivityTasks,
  flattenCompletedActivityTasks,
  getActivityActorTab,
  getActivityTabCounts,
} from "./activityListFilters";

describe("activity list filters", () => {
  const completedTasks = flattenCompletedActivityTasks(AGENT_HUB_TASK_SECTIONS);

  it("includes only completed tasks in recency order", () => {
    expect(completedTasks.every((task) => task.status === "completed")).toBe(true);
    expect(completedTasks[0]?.id).toBe("task-belmont-quote-sent");
  });

  it("filters by actor tab and search", () => {
    const copilotTasks = filterActivityTasks({
      tasks: completedTasks,
      actorTab: "copilot",
      searchQuery: "",
      filters: { timePeriod: "all" },
    });

    expect(copilotTasks.every((task) => getActivityActorTab(task) === "copilot")).toBe(true);

    const quoteMatch = filterActivityTasks({
      tasks: completedTasks,
      actorTab: "all",
      searchQuery: "Belmont",
      filters: { timePeriod: "all" },
    });

    expect(quoteMatch).toHaveLength(1);
    expect(quoteMatch[0]?.title).toContain("Belmont");
  });

  it("counts unread-friendly tabs", () => {
    const counts = getActivityTabCounts(completedTasks);
    expect(counts.all).toBe(completedTasks.length);
    expect(counts.copilot).toBeGreaterThan(0);
  });

  it("matches actor labels in search", () => {
    const priyaTask = completedTasks.find((task) => task.actionedBy?.label === "Priya");
    expect(priyaTask).toBeDefined();
    expect(activityMatchesSearch(priyaTask!, "Priya")).toBe(true);
  });
});
