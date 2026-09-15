// MOCK DATA — replace with real API responses

import { SAGE_BUILT_AGENTS, type SageBuiltAgent } from "./sageBuiltAgentsData";

export type BusinessFeedCopilotAgent = {
  id: string;
  name: string;
  imageSrc: string;
  /** When false, rail shows “Disabled”; otherwise “Enabled”. */
  enabled: boolean;
};

const SAGE_BUILT_BY_ID = Object.fromEntries(
  SAGE_BUILT_AGENTS.map((agent) => [agent.id, agent]),
) as Record<string, SageBuiltAgent>;

function agentFromSageBuilt(sageBuiltId: string, enabled: boolean): BusinessFeedCopilotAgent {
  const sageBuilt = SAGE_BUILT_BY_ID[sageBuiltId];
  if (!sageBuilt) {
    throw new Error(`Missing Sage-built agent: ${sageBuiltId}`);
  }

  return {
    id: sageBuilt.id,
    name: sageBuilt.name,
    imageSrc: sageBuilt.imageSrc,
    enabled,
  };
}

/** Subtitle under the Agents rail heading (Business Feed full page). */
export const BUSINESS_FEED_COPILOT_AGENTS_RAIL_SUMMARY =
  "Copilot agents that automate work for you";

/** Agents in the Business Feed right rail — briefing first; all running except the last. */
export function getBusinessFeedCopilotAgents(): BusinessFeedCopilotAgent[] {
  return [
    agentFromSageBuilt("business-briefing", true),
    agentFromSageBuilt("invoice-chaser", true),
    agentFromSageBuilt("bank-reconciliation", true),
    agentFromSageBuilt("vat-return-helper", true),
    agentFromSageBuilt("hr-policy-qa", false),
  ];
}
