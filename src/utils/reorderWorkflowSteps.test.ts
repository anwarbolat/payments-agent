import { describe, expect, it } from "vitest";
import { reorderWorkflowSteps } from "./reorderWorkflowSteps";

describe("reorderWorkflowSteps", () => {
  const steps = [
    { id: "a", actionId: "create-invoice" },
    { id: "b", actionId: "chase-overdue" },
    { id: "c", actionId: "pay-bills-due" },
  ];

  it("moves a step down", () => {
    expect(reorderWorkflowSteps(steps, 0, 1).map((step) => step.id)).toEqual(["b", "a", "c"]);
  });

  it("moves a step up", () => {
    expect(reorderWorkflowSteps(steps, 2, -1).map((step) => step.id)).toEqual(["a", "c", "b"]);
  });

  it("returns the original order when the move is out of range", () => {
    expect(reorderWorkflowSteps(steps, 0, -1)).toEqual(steps);
    expect(reorderWorkflowSteps(steps, 2, 1)).toEqual(steps);
  });
});
