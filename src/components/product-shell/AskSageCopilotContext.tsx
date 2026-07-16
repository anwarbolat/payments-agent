import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AgentHubTask } from "../../data/agentHubData";
import { ASK_SAGE_CHAT_HISTORY } from "../../data/askSageCopilotData";
import { generateTaskNameFromPrompt } from "../../utils/generateTaskName";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";
import type { CopilotChatScenario } from "../copilot-sidebar/types";
import { useCopilotChat } from "../copilot-sidebar/useCopilotChat";

type AskSageCopilotChat = ReturnType<typeof useCopilotChat>;

export type AskSageView = "hub" | "chat";

type AskSageCopilotContextValue = {
  chat: AskSageCopilotChat;
  view: AskSageView;
  taskName: string | null;
  selectedId: string | null;
  /** Fill the composer without sending. */
  applyPrompt: (prompt: string, id?: string) => void;
  /** Send a prompt through the embedded Copilot chat (runs workflows). */
  sendPrompt: (prompt: string, id?: string) => void;
  /** Open a task from the Agent Hub board. */
  startAgentHubTask: (task: AgentHubTask) => void;
  /** Reset chat and return to the Agent Hub landing view. */
  returnToHub: () => void;
  /** Increments when the hub view enters — drives load-in delight animation. */
  hubEnterCount: number;
  clearSelection: () => void;
};

const AskSageCopilotContext = createContext<AskSageCopilotContextValue | null>(null);

export function AskSageCopilotProvider({
  active = true,
  children,
}: {
  /** When false, copilot chat effects idle (e.g. user is on another spend screen). */
  active?: boolean;
  children: ReactNode;
}) {
  const [view, setView] = useState<AskSageView>("hub");
  const [hubEnterCount, setHubEnterCount] = useState(0);
  const prevActiveRef = useRef(false);
  const prevViewRef = useRef<AskSageView | null>(null);
  const [taskName, setTaskName] = useState<string | null>(null);
  const [chatScenario, setChatScenario] = useState<CopilotChatScenario | null>(null);
  const chat = useCopilotChat(active, chatScenario);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { setQuestion, handleSend, clearChat } = chat;

  const applyPrompt = useCallback(
    (prompt: string, id?: string) => {
      setQuestion(prompt);
      setSelectedId(id ?? null);
    },
    [setQuestion],
  );

  const resolveTaskName = useCallback((prompt: string, historyId?: string) => {
    if (historyId) {
      const historyItem = ASK_SAGE_CHAT_HISTORY.find((item) => item.id === historyId);
      if (historyItem) return historyItem.title;
    }

    return generateTaskNameFromPrompt(prompt);
  }, []);

  const sendPrompt = useCallback(
    (prompt: string, id?: string) => {
      setChatScenario(null);
      setSelectedId(id ?? null);
      setTaskName(resolveTaskName(prompt, id));
      setView("chat");
      handleSend(prompt);
    },
    [handleSend, resolveTaskName],
  );

  const startAgentHubTask = useCallback(
    (task: AgentHubTask) => {
      if (!task.workflowPrompt && !task.seededWorkflowId) return;

      const seededState = task.seededWorkflowId
        ? buildSeededChatForWorkflow(task.seededWorkflowId)
        : null;

      clearChat();
      setChatScenario({
        id: `agent-hub-task-${task.id}`,
        title: task.title,
        intro: "",
        starterQuestion: task.workflowPrompt ?? "",
        ...(seededState ? { seededState } : { autoSend: true }),
      });
      setSelectedId(null);
      setTaskName(task.title);
      setView("chat");
    },
    [clearChat],
  );

  const returnToHub = useCallback(() => {
    clearChat();
    setChatScenario(null);
    setSelectedId(null);
    setTaskName(null);
    setView("hub");
  }, [clearChat]);

  const clearSelection = useCallback(() => setSelectedId(null), []);

  useEffect(() => {
    const becameActive = active && !prevActiveRef.current;
    const enteredHub = view === "hub" && prevViewRef.current !== "hub";

    if (becameActive) {
      clearChat();
      setChatScenario(null);
      setSelectedId(null);
      setTaskName(null);
      setView("hub");
    }

    if (active && view === "hub" && (becameActive || enteredHub)) {
      setHubEnterCount((count) => count + 1);
    }

    prevActiveRef.current = active;
    prevViewRef.current = view;
  }, [active, view, clearChat]);

  const value = useMemo<AskSageCopilotContextValue>(
    () => ({
      chat,
      view,
      taskName,
      selectedId,
      applyPrompt,
      sendPrompt,
      startAgentHubTask,
      returnToHub,
      hubEnterCount,
      clearSelection,
    }),
    [chat, view, taskName, selectedId, applyPrompt, sendPrompt, startAgentHubTask, returnToHub, hubEnterCount, clearSelection],
  );

  return (
    <AskSageCopilotContext.Provider value={value}>{children}</AskSageCopilotContext.Provider>
  );
}

export function useAskSageCopilot() {
  const context = useContext(AskSageCopilotContext);
  if (!context) {
    throw new Error("useAskSageCopilot must be used within AskSageCopilotProvider");
  }
  return context;
}
