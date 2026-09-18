// MOCK DATA — replace with real API responses

import type { AgentHubPriorityPod } from "./agentHubPriorityPodData";
import { getBusinessFeedV2PriorityTasks } from "./businessFeedV2PriorityTasks";

export const BUSINESS_FEED_FULL_PAGE = {
  title: "Business feed",
  intro:
    "Your Sage agents surface what matters first. Open an item to review or complete it.",
  backLinkLabel: "Back",
} as const;

export type BusinessFeedFullPodEntry = {
  pod: AgentHubPriorityPod;
  /** When set, the primary CTA navigates instead of opening Copilot */
  routePath?: string;
  seededWorkflowId?: ReturnType<typeof getBusinessFeedV2PriorityTasks>[number]["seededWorkflowId"];
};

/** Full-page feed — same four priority tasks as the Overview rail. */
function forFullFeedPod(pod: AgentHubPriorityPod): AgentHubPriorityPod {
  return {
    ...pod,
    showProgress: false,
    showEyebrow: pod.showEyebrow === true,
  };
}

export function buildBusinessFeedFullPodEntries(
  _briefingTitle?: string,
): BusinessFeedFullPodEntry[] {
  return getBusinessFeedV2PriorityTasks().map((entry) => ({
    pod: forFullFeedPod(entry.pod),
    routePath: entry.routePath,
    seededWorkflowId: entry.seededWorkflowId,
  }));
}
