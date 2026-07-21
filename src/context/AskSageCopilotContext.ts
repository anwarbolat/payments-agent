import { createContext } from "react";
import type { useCopilotChat } from "../components/copilot-sidebar/useCopilotChat";
import type { AgentHubTask, AgentHubTaskSection } from "../data/agentHubData";

type AskSageCopilotChat = ReturnType<typeof useCopilotChat>;

export type AskSageView = "hub" | "chat";

export type AskSageCopilotContextValue = {
  chat: AskSageCopilotChat;
  view: AskSageView;
  taskName: string | null;
  selectedId: string | null;
  /** Live Business feed task sections (To review / Recents). */
  taskSections: AgentHubTaskSection[];
  /** Count of To review tasks — used for the Business feed nav badge. */
  businessFeedBadgeCount: number;
  /** Fill the composer without sending. */
  applyPrompt: (prompt: string, id?: string) => void;
  /** Send a prompt through the embedded Copilot chat. */
  sendPrompt: (prompt: string, id?: string) => void;
  /**
   * Reopen an existing Copilot chat (from history / Universal search).
   * Seeded chats hop straight into chat + canvas; others send the stored prompt.
   * When the Business feed isn’t active yet, queues the open for after navigation.
   */
  openExistingChat: (historyId: string) => void;
  /** Open a task from the Business feed. */
  startAgentHubTask: (task: AgentHubTask) => void;
  /** Pin or unpin a task (moves between Pin and time buckets). */
  toggleAgentHubTaskPin: (taskId: string) => void;
  /** Reset chat and return to the Business feed. */
  returnToHub: () => void;
  clearSelection: () => void;
};

export const AskSageCopilotContext = createContext<AskSageCopilotContextValue | null>(null);
