// MOCK DATA — replace with real API responses

import type {
  CopilotMessage,
  CopilotMessageSpeaker,
} from "../components/copilot-sidebar/types";

export const SUPPORT_HANDOFF_LOADING_LABEL = "Connecting you to an agent...";

const CUSTOMER_SUPPORT_AGENT: CopilotMessageSpeaker = {
  id: "kyle-mayne",
  name: "Kyle Mayne",
  role: "Customer Support Agent",
  src: "/avatars/kyle-mayne.png",
};

export function buildSupportHandoffMessage(): CopilotMessage {
  return {
    role: "assistant",
    speaker: CUSTOMER_SUPPORT_AGENT,
    supportHandoffTimestamp: "Today 16:49",
    content: "Hi, I can see you’re having trouble splitting a transaction. How can I help you today?",
  };
}
