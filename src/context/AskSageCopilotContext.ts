import { createContext } from "react";
import type { useCopilotChat } from "../components/copilot-sidebar/useCopilotChat";
import type { AgentHubTask, AgentHubTaskSection } from "../data/agentHubData";
import type { AskSageChatItem } from "../data/askSageCopilotData";
import type { CopilotChatScenario } from "../components/copilot-sidebar/types";
import type { VatAskPriyaStatus } from "../data/vatAskPriyaHandoff";

type AskSageCopilotChat = ReturnType<typeof useCopilotChat>;

export type AskSageView = "hub" | "chat";
export type AskSageStartScreen = "copilot" | "help";
export type VatPriorityStage = "outstanding" | "scheme" | "complete";
/** How Copilot fills the main column: docked rail vs replacing the current page. */
export type CopilotPresentation = "docked" | "fullscreen";

export type AskSageCopilotContextValue = {
  chat: AskSageCopilotChat;
  view: AskSageView;
  /** Controls the suggestions shown for a fresh Copilot conversation. */
  startScreen: AskSageStartScreen;
  /** Switch the suggestions shown on a blank conversation without clearing its thread. */
  setStartScreen: (startScreen: AskSageStartScreen) => void;
  taskName: string | null;
  selectedId: string | null;
  /** Live Business feed task sections (To review / Recents). */
  taskSections: AgentHubTaskSection[];
  /** Count of To review tasks — used for the Business feed nav badge. */
  businessFeedBadgeCount: number;
  /** Count of unread activity items — used for the Activity nav badge. */
  activityUnreadBadgeCount: number;
  /** Current step in the focused VAT priority-card journey. */
  vatPriorityStage: VatPriorityStage;
  /** Rose ↔ Priya handoff on the outstanding VAT actions thread (resets on refresh). */
  vatAskPriyaStatus: VatAskPriyaStatus;
  /** Reopen the outstanding VAT actions chat from its saved snapshot. */
  openOutstandingVatActionsChat: () => void;
  /** Fill the composer without sending. */
  applyPrompt: (prompt: string, id?: string) => void;
  /** Send a prompt through the embedded Copilot chat. */
  sendPrompt: (prompt: string, id?: string) => void;
  /** Run a structured composer action and link its Copilot thread to feed history. */
  runCopilotAction: (actionId: string, prompt: string) => void;
  /** Open a fresh blank Copilot chat in the current docked / fullscreen presentation. */
  openNewChat: () => void;
  /** Open a fresh Copilot conversation with help-only suggestions. */
  openHelpChat: () => void;
  /**
   * Re-show the Copilot panel without clearing the thread.
   * Used when reopening after a soft close (header toggle / Close).
   */
  reopenChat: () => void;
  /**
   * Live recents list (seed history + chats from this session).
   * Used by the header Recents menu and Copilot nav.
   */
  recentChats: AskSageChatItem[];
  /**
   * Upsert the open thread into Recents (e.g. before showing the chat list).
   * No-op when the composer is still blank / untitled.
   */
  syncCurrentChatToRecents: () => void;
  /** Rename a chat in recents (and the open header title when that chat is active). */
  renameRecentChat: (chatId: string, title: string) => void;
  /** Open a seeded Copilot chat-and-canvas workspace without changing route. */
  openChatScenario: (scenario: CopilotChatScenario, title?: string) => void;
  /**
   * Reopen an existing Copilot chat (from history / Universal search).
   * Seeded chats hop straight into chat + canvas; others send the stored prompt.
   * When the Business feed isn’t active yet, queues the open for after navigation.
   */
  openExistingChat: (historyId: string) => void;
  /**
   * Open a task from the Business feed (or from product screens via Ask Copilot).
   * When the Business feed isn’t active yet, queues the open for after navigation.
   * `returnPath` sends the user back there when they close Copilot (e.g. invoice detail).
   */
  startAgentHubTask: (
    task: AgentHubTask,
    options?: { returnPath?: string },
  ) => void;
  /** Pin or unpin a task (moves between Pin and time buckets). */
  toggleAgentHubTaskPin: (taskId: string) => void;
  /**
   * Close the open Copilot chat. If it was launched with a `returnPath`
   * (e.g. from a sales invoice), navigate back there; otherwise stay on the hub.
   */
  closeChat: () => void;
  /** Reset chat and stay on / return to the Business feed hub (clears any return path). No-op while docked Copilot is open. */
  returnToHub: () => void;
  /** Close fullscreen Copilot when navigating. Docked Copilot is left open. */
  dismissChatIfOpen: () => void;
  clearSelection: () => void;
  /** Flat global nav: whether the left rail is showing Copilot chats instead of primary items. */
  copilotNavOpen: boolean;
  /** Switch the left rail to Copilot chats (used with Ask Copilot). */
  openCopilotNav: () => void;
  /** Return the left rail to primary navigation. */
  closeCopilotNav: () => void;
  /**
   * Docked = 320px rail beside the current route (Ask Copilot).
   * Fullscreen = replaces the Business feed hub (composer submit).
   */
  copilotPresentation: CopilotPresentation;
  /** Prefer docked or fullscreen when opening Copilot. */
  setCopilotPresentation: (presentation: CopilotPresentation) => void;
  /** Dock fills the main column and hides the product page beside it. */
  copilotDockMaximized: boolean;
  /** Expand or restore the docked Copilot panel width. */
  setCopilotDockMaximized: (maximized: boolean) => void;
  /**
   * Open a product page beside Copilot. From fullscreen / maximised chat,
   * docks then restores with the rail shrink so the page slides open on the left.
   */
  openPageFromCopilot: (path: string, options?: import("react-router-dom").NavigateOptions) => void;
  /**
   * Incremented when fullscreen chat should dock then restore to reveal a page.
   * ProductShellCopilotWorkspace listens and drives the butter shrink.
   */
  copilotPageRevealNonce: number;
};

export const AskSageCopilotContext = createContext<AskSageCopilotContextValue | null>(null);
