import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AskSageCopilotContext,
  type AskSageCopilotContextValue,
  type AskSageView,
} from "../../context/AskSageCopilotContext";
import type { AgentHubTask } from "../../data/agentHubData";
import { ASK_SAGE_CHAT_HISTORY } from "../../data/askSageCopilotData";
import { generateTaskNameFromPrompt } from "../../utils/generateTaskName";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";
import type { CopilotChatScenario } from "../copilot-sidebar/types";
import { useCopilotChat } from "../copilot-sidebar/useCopilotChat";

export function AskSageCopilotProvider({
  active = true,
  children,
}: {
  /** When false, copilot chat effects idle (e.g. user is on another spend screen). */
  active?: boolean;
  children: ReactNode;
}) {
  const [view, setView] = useState<AskSageView>("hub");
  const prevActiveRef = useRef(false);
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
      const seededState = task.seededWorkflowId
        ? buildSeededChatForWorkflow(task.seededWorkflowId)
        : null;
      const starterQuestion =
        task.workflowPrompt ?? `Show me details for ${task.title}`;

      clearChat();
      setSelectedId(null);
      setTaskName(task.title);
      setView("chat");

      if (seededState) {
        setChatScenario({
          id: `agent-hub-task-${task.id}`,
          title: task.title,
          intro: "",
          starterQuestion,
          seededState,
        });
        return;
      }

      // Completed and review tasks open chat immediately — do not rely on autoSend.
      setChatScenario(null);
      handleSend(starterQuestion);
    },
    [clearChat, handleSend],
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

    if (becameActive) {
      clearChat();
      setChatScenario(null);
      setSelectedId(null);
      setTaskName(null);
      setView("hub");
    }

    prevActiveRef.current = active;
  }, [active, clearChat]);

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
      clearSelection,
    }),
    [chat, view, taskName, selectedId, applyPrompt, sendPrompt, startAgentHubTask, returnToHub, clearSelection],
  );

  return (
    <AskSageCopilotContext.Provider value={value}>{children}</AskSageCopilotContext.Provider>
  );
}
