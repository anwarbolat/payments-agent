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
  /** When true, the primary CTA does nothing. */
  ctaInert?: boolean;
  /** When set, the primary CTA navigates instead of opening Copilot */
  routePath?: string;
  /** When true with routePath, also open Copilot on that page. */
  openCopilot?: boolean;
  seededWorkflowId?: ReturnType<typeof getBusinessFeedV2PriorityTasks>[number]["seededWorkflowId"];
  seededState?: ReturnType<typeof getBusinessFeedV2PriorityTasks>[number]["seededState"];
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
    ctaInert: entry.ctaInert,
    routePath: entry.routePath,
    openCopilot: entry.openCopilot,
    seededWorkflowId: entry.seededWorkflowId,
    seededState: entry.seededState,
  }));
}
