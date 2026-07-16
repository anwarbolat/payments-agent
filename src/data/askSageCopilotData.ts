export type AskSageChatItem = {
  id: string;
  title: string;
  meta: string;
  initials: string;
  /** Prompt sent into the embedded Copilot chat when the history item is clicked. */
  prompt: string;
};

/** Recent chat history for the Copilot secondary nav. */
export const ASK_SAGE_CHAT_HISTORY: AskSageChatItem[] = [
  {
    id: "hist-1",
    title: "Reconcile last month’s bank feed",
    meta: "Yesterday",
    initials: "BF",
    prompt: "Reconcile last month’s bank feed",
  },
  {
    id: "hist-2",
    title: "Draft invoice for Canny Cakes",
    meta: "2 days ago",
    initials: "CC",
    prompt: "Create an invoice to Canny Cakes",
  },
  {
    id: "hist-3",
    title: "VAT return checklist for Q1",
    meta: "Last week",
    initials: "VAT",
    prompt: "VAT return checklist for Q1",
  },
  {
    id: "hist-4",
    title: "Who owes Rose & Rye money?",
    meta: "Last week",
    initials: "AR",
    prompt: "Who owes me money?",
  },
];
