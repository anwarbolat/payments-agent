import { describe, expect, it } from "vitest";
import {
  rankGettingStartedTasks,
  WELCOME_GETTING_STARTED_TASKS,
} from "./welcomeGettingStartedTasks";

describe("rankGettingStartedTasks", () => {
  it("puts tasks matching selected intents first while preserving catalogue order", () => {
    const ranked = rankGettingStartedTasks(["get-paid", "vat"]);

    expect(ranked.slice(0, 4).map((task) => task.id)).toEqual([
      "get-paid-faster",
      "create-invoice",
      "import-customers",
      "manage-overdue-debt",
    ]);
    expect(ranked.find((task) => task.id === "setup-mtd")).toBe(
      WELCOME_GETTING_STARTED_TASKS.find((task) => task.id === "setup-mtd"),
    );
    expect(ranked).toHaveLength(WELCOME_GETTING_STARTED_TASKS.length);
  });

  it("returns the full catalogue when no intents are selected", () => {
    expect(rankGettingStartedTasks([])).toEqual(WELCOME_GETTING_STARTED_TASKS);
  });
});
