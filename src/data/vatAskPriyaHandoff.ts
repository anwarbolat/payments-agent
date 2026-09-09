// MOCK DATA — replace with real API responses

import type { CopilotMessage, CopilotMessageSpeaker } from "../components/copilot-sidebar/types";
import type { AgentHubPriorityPod } from "./agentHubPriorityPodData";
import { AGENT_HUB_FEED_ACCESS } from "./agentHubData";
import { UNASSIGNED_PAYMENT_DETAILS } from "./outstandingVatActionsData";

export const OUTSTANDING_VAT_ASK_PRIYA_TASK_ID = "vat-outstanding-actions";

export const OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE = "2 outstanding VAT actions";

export type VatAskPriyaStatus = "idle" | "awaiting" | "replied" | "seen";

export function shouldShowRosePriyaReplyHomeCard(status: VatAskPriyaStatus): boolean {
  return status === "replied";
}

export function hasVatAskPriyaResponse(status: VatAskPriyaStatus): boolean {
  return status === "replied" || status === "seen";
}

/** Message index whose canvas shows Priya's VAT recommendation for Rose. */
export function getOutstandingVatPriyaReplyCanvasIndex(
  messages: CopilotMessage[],
): number | undefined {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.workflowStepId === "unassigned-payment-priya-reply") {
      return index;
    }
  }
  return undefined;
}

export function getPriyaFeedMember(): CopilotMessageSpeaker {
  const member = AGENT_HUB_FEED_ACCESS.find((person) => person.id === "priya");
  if (!member) {
    return { id: "priya", name: "Priya Sharma" };
  }
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    src: member.src,
    initials: member.initials,
  };
}

/** Accountant For you — Rose's VAT ask while Priya has not replied yet. */
export const ACCOUNTANT_HOME_POD_ROSE_VAT_ASK: AgentHubPriorityPod = {
  id: "accountant-rose-vat-ask",
  title: "Rose Hudson needs a VAT decision",
  subtitle: `Rose & Rye Bakery Ltd — unassigned ${UNASSIGNED_PAYMENT_DETAILS.amount} from ${UNASSIGNED_PAYMENT_DETAILS.businessName}`,
  steps: [],
  estimatedTimeLabel: "",
  ctaLabel: "Review and reply",
  ctaPrompt: "Review the outstanding VAT actions",
  seededWorkflowId: "outstanding-vat-actions",
  showProgress: false,
  showSteps: false,
  showTimeEstimate: false,
};

/** Rose For you — Priya has replied on the outstanding VAT thread. */
export const ROSE_HOME_POD_PRIYA_VAT_REPLY: AgentHubPriorityPod = {
  id: "rose-priya-vat-reply",
  title: "Priya has responded on your VAT return",
  subtitle: `She reviewed the ${UNASSIGNED_PAYMENT_DETAILS.amount} Hartley Events payment`,
  steps: [],
  estimatedTimeLabel: "",
  ctaLabel: "Continue review",
  ctaPrompt: "Review the outstanding VAT actions",
  seededWorkflowId: "outstanding-vat-actions",
  showProgress: false,
  showSteps: false,
  showTimeEstimate: false,
};
