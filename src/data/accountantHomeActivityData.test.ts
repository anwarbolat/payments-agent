import { describe, expect, it } from "vitest";
import { ACCOUNTANT_HOME_ACTIVITY_TASKS } from "./accountantHomeActivityData";

describe("accountant Home Recent activity", () => {
  it("uses the Accountants Vision practice activity in design order", () => {
    expect(ACCOUNTANT_HOME_ACTIVITY_TASKS.map((task) => task.title)).toEqual([
      "Approved Monthly Payroll for 12 Clients",
      "Chased 4 clients for missing MTD data",
      "Autocategorised 112 transactions across 17 Sole Trade clients",
      "Completed MTD for Income Tax Q1 submissions for 2 clients",
      "Collected 12 missing documents from clients",
      "Marked Luigis Tire Shop MTD for Income Tax Q1 VAT return as Blocked.",
    ]);
  });

  it("gives every item an actor, time, and follow-up", () => {
    ACCOUNTANT_HOME_ACTIVITY_TASKS.forEach((task) => {
      expect(task.actionedBy?.label).toBeTruthy();
      expect(task.timestamp.length).toBeGreaterThan(0);
      expect(task.activityLinks?.length).toBeGreaterThan(0);
      expect(task.status).toBe("completed");
    });
  });
});
