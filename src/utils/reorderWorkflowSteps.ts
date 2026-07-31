import type { WorkflowStep } from "../data/copilotActionCatalog";

export function reorderWorkflowSteps(
  steps: WorkflowStep[],
  index: number,
  direction: -1 | 1,
): WorkflowStep[] {
  const target = index + direction;
  if (target < 0 || target >= steps.length) {
    return steps;
  }
  const next = [...steps];
  const [removed] = next.splice(index, 1);
  next.splice(target, 0, removed);
  return next;
}
