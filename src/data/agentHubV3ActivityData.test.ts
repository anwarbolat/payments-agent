import { describe, expect, it } from "vitest";
import type { AgentHubTask, AgentHubTaskSection } from "./agentHubData";
import {
  applyAgentHubTaskActivity,
  buildAgentHubDisplaySections,
  completeAgentHubTask,
} from "./agentHubData";
import { buildAgentHubV3LatestActivityTasks } from "./agentHubV3ActivityData";

function buildInvoiceActionTask(status: AgentHubTask["status"]): AgentHubTask {
  return {
    id: "task-action-create-invoice",
    title: "Invoice SI-2847 created for Canny Cakes Ltd",
    actionedBy: { type: "copilot", label: "Copilot" },
    timestamp: "10:15 am",
    daysAgo: 0,
    lastActivityAt: 100,
    lastMessage: "Invoice SI-2847 is ready to review.",
    status,
    workflowPrompt: "Create an invoice to Canny Cakes",
    seededWorkflowId: "create-invoice-canny-cakes",
  };
}

function sectionsWith(task: AgentHubTask): AgentHubTaskSection[] {
  return [{ id: "inbox", title: "Inbox", tasks: [task] }];
}

describe("buildAgentHubV3LatestActivityTasks", () => {
  it("keeps a launched action recoverable when the feed returns", () => {
    const tasks = buildAgentHubV3LatestActivityTasks(
      sectionsWith(buildInvoiceActionTask("attention")),
      new Date("2026-07-31T10:17:00"),
    );

    expect(tasks[0]).toMatchObject({
      id: "task-action-create-invoice",
      status: "attention",
      seededWorkflowId: "create-invoice-canny-cakes",
    });
  });

  it("prepends a completed action with its workflow link intact", () => {
    const tasks = buildAgentHubV3LatestActivityTasks(
      sectionsWith(buildInvoiceActionTask("completed")),
      new Date("2026-07-31T10:17:00"),
    );

    expect(tasks[0]).toMatchObject({
      id: "task-action-create-invoice",
      status: "completed",
      seededWorkflowId: "create-invoice-canny-cakes",
    });
  });

  it("adds the action to recent activity after the open workspace is closed", () => {
    const openWorkspaceSections = sectionsWith(
      buildInvoiceActionTask("attention"),
    );
    const closedWorkspaceSections = completeAgentHubTask(
      openWorkspaceSections,
      "task-action-create-invoice",
    );
    const displayedSections = buildAgentHubDisplaySections(
      closedWorkspaceSections,
    );

    const tasks = buildAgentHubV3LatestActivityTasks(
      displayedSections,
      new Date("2026-07-31T10:17:00"),
    );

    expect(tasks[0]).toMatchObject({
      id: "task-action-create-invoice",
      status: "completed",
      title: "Invoice SI-2847 created for Canny Cakes Ltd",
    });
  });

  it("renames the activity when the generated invoice identifies its customer", () => {
    const sections = applyAgentHubTaskActivity(
      sectionsWith(buildInvoiceActionTask("attention")),
      "task-action-create-invoice",
      { title: "Sales Invoice for Greenfield Café" },
    );

    expect(sections[0]?.tasks[0]?.title).toBe(
      "Sales Invoice for Greenfield Café",
    );
  });
});
