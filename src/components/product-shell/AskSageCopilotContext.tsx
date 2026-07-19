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
import {
  AGENT_HUB_TASK_SECTIONS,
  cloneAgentHubTaskSections,
  completeAgentHubTask,
  countAgentHubAttentionTasks,
  DAILY_HEALTH_BRIEF_TASK_ID,
  type AgentHubTask,
} from "../../data/agentHubData";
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
  const [taskSections, setTaskSections] = useState(() =>
    cloneAgentHubTaskSections(AGENT_HUB_TASK_SECTIONS),
  );
  /** PROTOTYPE: task id to complete when the user closes the brief and returns to the feed */
  const pendingCompleteTaskIdRef = useRef<string | null>(null);
  const { setQuestion, handleSend, clearChat } = chat;

  const businessFeedBadgeCount = useMemo(
    () => countAgentHubAttentionTasks(taskSections),
    [taskSections],
  );

  const completePendingTask = useCallback(() => {
    const taskId = pendingCompleteTaskIdRef.current;
    if (!taskId) {
      return;
    }
    pendingCompleteTaskIdRef.current = null;
    setTaskSections((previous) => completeAgentHubTask(previous, taskId));
  }, []);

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

      // PROTOTYPE: daily health brief completes when opened then closed (return to hub)
      pendingCompleteTaskIdRef.current =
        task.id === DAILY_HEALTH_BRIEF_TASK_ID && task.status === "attention"
          ? task.id
          : null;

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
    completePendingTask();
    clearChat();
    setChatScenario(null);
    setSelectedId(null);
    setTaskName(null);
    setView("hub");
  }, [clearChat, completePendingTask]);

  const clearSelection = useCallback(() => setSelectedId(null), []);

  useEffect(() => {
    const wasActive = prevActiveRef.current;
    const becameActive = active && !wasActive;
    const becameInactive = !active && wasActive;

    // Leaving Business inbox while a review is open counts as closing it
    if (becameInactive) {
      completePendingTask();
    }

    if (becameActive) {
      clearChat();
      setChatScenario(null);
      setSelectedId(null);
      setTaskName(null);
      setView("hub");
    }

    prevActiveRef.current = active;
  }, [active, clearChat, completePendingTask]);

  const value = useMemo<AskSageCopilotContextValue>(
    () => ({
      chat,
      view,
      taskName,
      selectedId,
      taskSections,
      businessFeedBadgeCount,
      applyPrompt,
      sendPrompt,
      startAgentHubTask,
      returnToHub,
      clearSelection,
    }),
    [
      chat,
      view,
      taskName,
      selectedId,
      taskSections,
      businessFeedBadgeCount,
      applyPrompt,
      sendPrompt,
      startAgentHubTask,
      returnToHub,
      clearSelection,
    ],
  );

  return (
    <AskSageCopilotContext.Provider value={value}>{children}</AskSageCopilotContext.Provider>
  );
}
