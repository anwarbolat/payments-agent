import type {
  CopilotChatSeededState,
  CopilotWorkflowId,
} from "../components/copilot-sidebar/types";

export type AskSageChatItem = {
  id: string;
  title: string;
  meta: string;
  initials: string;
  /** Prompt sent into the embedded Copilot chat when the history item is clicked. */
  prompt: string;
  /**
   * When set, opening this chat resumes a mid-workflow thread with the canvas
   * already open — same pattern as Business feed tasks.
   */
  seededWorkflowId?: CopilotWorkflowId;
  /**
   * Full thread snapshot when a live chat is archived to Recents
   * (e.g. via New chat). Preferred over replaying `prompt` / `seededWorkflowId`.
   */
  seededState?: CopilotChatSeededState;
};

/** Build short initials for a chat title shown in recents / search. */
export function initialsFromChatTitle(title: string): string {
  const parts = title.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return title.trim().slice(0, 2).toUpperCase() || "CH";
}

/**
 * Rename a chat in the recents list. Returns null when the name is blank
 * or the id is missing — same pattern as client-folder rename.
 */
export function renameRecentChatItem(
  chats: readonly AskSageChatItem[],
  chatId: string,
  title: string,
): AskSageChatItem[] | null {
  const trimmed = title.trim();
  if (!trimmed || !chats.some((chat) => chat.id === chatId)) {
    return null;
  }

  return chats.map((chat) =>
    chat.id === chatId
      ? { ...chat, title: trimmed, initials: initialsFromChatTitle(trimmed) }
      : chat,
  );
}

/** Recent chat history for the Copilot secondary nav / Universal search. */
export const ASK_SAGE_CHAT_HISTORY: AskSageChatItem[] = [
  {
    id: "hist-paying-suppliers",
    title: "Anderton Fuels payment held: verify bank details",
    meta: "Today",
    initials: "PS",
    prompt: "Review the Anderton Fuels payment hold",
    seededWorkflowId: "paying-suppliers",
  },
  {
    id: "hist-bank-review",
    title: "Review 7 bank transactions",
    meta: "Today",
    initials: "BK",
    prompt: "Help me review today's bank transactions",
    seededWorkflowId: "bank-transactions-review",
  },
  {
    id: "hist-1",
    title: "Daily business brief",
    meta: "Today",
    initials: "BF",
    prompt: "Show me today’s business health brief",
    seededWorkflowId: "daily-health-brief",
  },
];
