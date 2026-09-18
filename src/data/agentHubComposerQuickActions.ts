// MOCK DATA — replace with real Copilot intents / routing

import type { Icon } from "@tabler/icons-react";
import { IconFilePlus, IconHierarchy2, IconMailForward } from "@tabler/icons-react";

export type AgentHubComposerQuickAction = {
  id: string;
  label: string;
  icon: Icon;
  /** Opens slash-skill menu under the ask box instead of sending immediately */
  opensSkillPicker?: boolean;
};

/** Business feed v2 — opens the saved-workflows panel before category chips. */
export const AGENT_HUB_COMPOSER_MY_SKILLS_QUICK_ACTION: AgentHubComposerQuickAction = {
  id: "my-skills",
  label: "My workflows",
  icon: IconHierarchy2,
  opensSkillPicker: true,
};

export const AGENT_HUB_COMPOSER_QUICK_ACTIONS_V3: AgentHubComposerQuickAction[] = [
  {
    id: "create",
    label: "Create",
    icon: IconFilePlus,
    opensSkillPicker: true,
  },
  {
    id: "chase",
    label: "Chase",
    icon: IconMailForward,
    opensSkillPicker: true,
  },
];
