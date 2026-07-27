// MOCK DATA — replace with real Copilot intents / routing

import type { Icon } from "@tabler/icons-react";
import {
  IconCash,
  IconFilePlus,
  IconMailForward,
  IconReportAnalytics,
  IconScale,
} from "@tabler/icons-react";

export type AgentHubComposerQuickAction = {
  id: string;
  label: string;
  icon: Icon;
  /** Opens slash-skill menu under the ask box instead of sending immediately */
  opensSkillPicker?: boolean;
};

export const AGENT_HUB_COMPOSER_QUICK_ACTIONS_V3: AgentHubComposerQuickAction[] = [
  {
    id: "create",
    label: "Create",
    icon: IconFilePlus,
    opensSkillPicker: true,
  },
  {
    id: "report",
    label: "Report",
    icon: IconReportAnalytics,
    opensSkillPicker: true,
  },
  {
    id: "chase",
    label: "Chase",
    icon: IconMailForward,
    opensSkillPicker: true,
  },
  {
    id: "reconcile",
    label: "Reconcile",
    icon: IconScale,
    opensSkillPicker: true,
  },
  {
    id: "pay",
    label: "Pay",
    icon: IconCash,
    opensSkillPicker: true,
  },
];
