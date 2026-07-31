import { describe, expect, it } from "vitest";
import {
  buildWorkflowStarterPrompt,
  createDefaultCopilotWorkflows,
} from "../../../data/copilotActionCatalog";
import {
  createEmptyWorkflowDraft,
  workflowDraftToWorkflow,
} from "../../../utils/copilotWorkflowEditor";

describe("copilot workflow editor", () => {
  it("builds a starter prompt from workflow description and step names", () => {
    const [workflow] = createDefaultCopilotWorkflows();
    const prompt = buildWorkflowStarterPrompt(workflow);
    expect(prompt).toContain(workflow.description);
    expect(prompt.toLowerCase()).toContain("match bank transactions");
  });

  it("validates required workflow fields before save", () => {
    expect(workflowDraftToWorkflow(createEmptyWorkflowDraft())).toBeNull();
    expect(
      workflowDraftToWorkflow({
        id: null,
        name: "Weekly review",
        description: "Review sales and purchases.",
        icon: "clipboard-list",
        steps: [{ id: "s1", actionId: "report-pl" }],
      })?.name,
    ).toBe("Weekly review");
  });
});
