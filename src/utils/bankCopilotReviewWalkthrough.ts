import type { AgentHubTask } from "../data/agentHubData";
import { formatClockTime } from "./mockDates";

/** Seeds the bank-transactions-review Copilot workflow from banking counts. */
export function createBankCopilotReviewWalkthroughTask(
  remainingCount: number,
  processedCount: number,
): AgentHubTask {
  const processedLabel = processedCount.toLocaleString("en-GB");
  const remainingLabel = remainingCount.toLocaleString("en-GB");
  const now = new Date();

  return {
    id: "bank-copilot-walkthrough",
    title: `${processedLabel} bank transactions coded automatically`,
    timestamp: formatClockTime(now.getHours(), now.getMinutes()),
    lastMessage: `${remainingLabel} left for you to review.`,
    status: "attention",
    workflowPrompt: "Show me the bank transactions you processed automatically this month",
    seededWorkflowId: "bank-transactions-review",
  };
}
