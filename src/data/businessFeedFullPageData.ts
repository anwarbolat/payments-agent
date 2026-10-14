// MOCK DATA — replace with real API responses.

import type { AgentHubPriorityPod } from "./agentHubPriorityPodData";
import { getBusinessFeedV2PriorityTasks } from "./businessFeedV2PriorityTasks";

export const BUSINESS_FEED_FULL_PAGE = {
  title: "Business Feed",
  intro: "Review and complete the work that needs your attention.",
} as const;

/**
 * Kept as a compatibility boundary for live Vite sessions that loaded the
 * previous full-feed module before the Work queue redesign.
 */
export type BusinessFeedFullPodEntry = {
  pod: AgentHubPriorityPod;
  routePath?: string;
  seededWorkflowId?: ReturnType<typeof getBusinessFeedV2PriorityTasks>[number]["seededWorkflowId"];
};

export function buildBusinessFeedFullPodEntries(): BusinessFeedFullPodEntry[] {
  return getBusinessFeedV2PriorityTasks().map((entry) => ({
    pod: {
      ...entry.pod,
      showProgress: false,
      showEyebrow: entry.pod.showEyebrow === true,
    },
    routePath: entry.routePath,
    seededWorkflowId: entry.seededWorkflowId,
  }));
}
