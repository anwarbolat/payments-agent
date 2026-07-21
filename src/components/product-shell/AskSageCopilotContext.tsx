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
  buildAgentHubDisplaySections,
  cloneAgentHubTaskSections,
  completeAgentHubTask,
  countAgentHubAttentionTasks,
  toggleAgentHubTaskFlag as toggleTaskFlagInSections,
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
  /** PROTOTYPE: attention task id to clear (orange dot) when the user returns to the hub */
  const pendingCompleteTaskIdRef = useRef<string | null>(null);
  /** PROTOTYPE: chat to open once Business inbox becomes active (e.g. from Universal search). */
  const pendingExistingChatIdRef = useRef<string | null>(null);
  const { setQuestion, handleSend, clearChat } = chat;

  const businessFeedBadgeCount = useMemo(
    () => countAgentHubAttentionTasks(taskSections),
    [taskSections],
  );

  const displayTaskSections = useMemo(
    () => buildAgentHubDisplaySections(taskSections),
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

  const toggleAgentHubTaskFlag = useCallback((taskId: string) => {
    setTaskSections((previous) => toggleTaskFlagInSections(previous, taskId));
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

  const openExistingChatNow = useCallback(
    (historyId: string) => {
      const historyItem = ASK_SAGE_CHAT_HISTORY.find((item) => item.id === historyId);
      if (!historyItem) return;

      const seededState = historyItem.seededWorkflowId
        ? buildSeededChatForWorkflow(historyItem.seededWorkflowId)
        : null;

      clearChat();
      setSelectedId(historyItem.id);
      setTaskName(historyItem.title);
      setView("chat");

      if (seededState) {
        setChatScenario({
          id: `history-${historyItem.id}`,
          title: historyItem.title,
          intro: "",
          starterQuestion: historyItem.prompt,
          seededState,
        });
        return;
      }

      setChatScenario(null);
      handleSend(historyItem.prompt);
    },
    [clearChat, handleSend],
  );

  const openExistingChat = useCallback(
    (historyId: string) => {
      if (active) {
        openExistingChatNow(historyId);
        return;
      }
      // Queue until Business inbox mounts / becomes active after navigation.
      pendingExistingChatIdRef.current = historyId;
    },
    [active, openExistingChatNow],
  );

  const startAgentHubTask = useCallback(
    (task: AgentHubTask) => {
      const seededState = task.seededWorkflowId
        ? buildSeededChatForWorkflow(task.seededWorkflowId)
        : null;
      const starterQuestion =
        task.workflowPrompt ?? `Show me details for ${task.title}`;

      // PROTOTYPE: any new (attention) item clears its orange dot when opened then closed
      pendingCompleteTaskIdRef.current =
        task.status === "attention" ? task.id : null;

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
      const pendingChatId = pendingExistingChatIdRef.current;
      pendingExistingChatIdRef.current = null;

      if (pendingChatId) {
        openExistingChatNow(pendingChatId);
      } else {
        clearChat();
        setChatScenario(null);
        setSelectedId(null);
        setTaskName(null);
        setView("hub");
      }
    }

    prevActiveRef.current = active;
  }, [active, clearChat, completePendingTask, openExistingChatNow]);

  const value = useMemo<AskSageCopilotContextValue>(
    () => ({
      chat,
      view,
      taskName,
      selectedId,
      taskSections: displayTaskSections,
      businessFeedBadgeCount,
      applyPrompt,
      sendPrompt,
      openExistingChat,
      startAgentHubTask,
      toggleAgentHubTaskFlag,
      returnToHub,
      clearSelection,
    }),
    [
      chat,
      view,
      taskName,
      selectedId,
      displayTaskSections,
      businessFeedBadgeCount,
      applyPrompt,
      sendPrompt,
      openExistingChat,
      startAgentHubTask,
      toggleAgentHubTaskFlag,
      returnToHub,
      clearSelection,
    ],
  );

  return (
    <AskSageCopilotContext.Provider value={value}>{children}</AskSageCopilotContext.Provider>
  );
}
