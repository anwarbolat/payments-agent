import {
  buildWelcomeBankConnectionMessage,
  buildWelcomeInvoiceTemplateMessage,
} from "../components/copilot-sidebar/welcomeOnboardingChat";
import type {
  CopilotChatSeededState,
  CopilotWorkflowId,
} from "../components/copilot-sidebar/types";

export function buildGettingStartedSeededState(
  taskId: string,
): CopilotChatSeededState | null {
  switch (taskId) {
    case "connect-bank":
      return {
        messages: [buildWelcomeBankConnectionMessage()],
      };
    case "create-invoice":
      return {
        messages: [buildWelcomeInvoiceTemplateMessage()],
        canvasMessageIndex: 0,
      };
    default:
      return null;
  }
}

export function getGettingStartedWorkflowId(
  taskId: string,
): CopilotWorkflowId | undefined {
  switch (taskId) {
    case "get-paid-faster":
    case "manage-overdue-debt":
      return "outstanding-invoices-last-month";
    case "explore-reporting":
      return "daily-health-brief";
    case "setup-mtd":
      return "review-vat-return";
    default:
      return undefined;
  }
}
