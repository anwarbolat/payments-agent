import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  AskSageCopilotContext,
  type AskSageCopilotContextValue,
  type AskSageView,
} from "../../context/AskSageCopilotContext";
import {
  AGENT_HUB_TASK_SECTIONS,
  applyAgentHubTaskActivity,
  buildAgentHubDisplaySections,
  cloneAgentHubTaskSections,
  completeAgentHubTask,
  countAgentHubAttentionTasks,
  createAgentHubTaskFromPrompt,
  markAgentHubTaskMentionRead,
  toggleAgentHubTaskPin as toggleTaskPinInSections,
  type AgentHubTask,
} from "../../data/agentHubData";
import { ASK_SAGE_CHAT_HISTORY } from "../../data/askSageCopilotData";
import { generateTaskNameFromPrompt } from "../../utils/generateTaskName";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";
import type { CopilotChatScenario } from "../copilot-sidebar/types";
import { useCopilotChat } from "../copilot-sidebar/useCopilotChat";

type PendingAgentHubTask = {
  task: AgentHubTask;
  returnPath?: string;
};

export function AskSageCopilotProvider({
  active = true,
  children,
}: {
  /** When false, copilot chat effects idle (e.g. user is on another spend screen). */
  active?: boolean;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const [view, setView] = useState<AskSageView>("hub");
  const prevActiveRef = useRef(false);
  const [taskName, setTaskName] = useState<string | null>(null);
  const [chatScenario, setChatScenario] = useState<CopilotChatScenario | null>(null);
  const chat = useCopilotChat(active, chatScenario);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [taskSections, setTaskSections] = useState(() =>
    cloneAgentHubTaskSections(AGENT_HUB_TASK_SECTIONS),
  );
  /** Feed task whose Copilot chat is currently open — used to mirror chat activity back to the feed */
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  /**
   * Number of messages the active task's chat opened with (seeded length, or 0
   * for a fresh chat). Messages beyond this count are genuine additions and
   * bubble the task to the top of Today.
   */
  const openTaskBaselineRef = useRef(0);
  /** PROTOTYPE: attention task id to clear (orange dot) when the user returns to the hub */
  const pendingCompleteTaskIdRef = useRef<string | null>(null);
  /** PROTOTYPE: chat to open once Business feed becomes active (e.g. from Universal search). */
  const pendingExistingChatIdRef = useRef<string | null>(null);
  /** PROTOTYPE: agent hub task to open once Business feed becomes active (e.g. Ask Copilot from invoice detail). */
  const pendingAgentHubTaskRef = useRef<PendingAgentHubTask | null>(null);
  /** When set, closing Copilot navigates here instead of staying on the hub. */
  const returnPathAfterCloseRef = useRef<string | null>(null);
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

  const toggleAgentHubTaskPin = useCallback((taskId: string) => {
    setTaskSections((previous) => toggleTaskPinInSections(previous, taskId));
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

      const title = resolveTaskName(prompt, id);

      // Brand-new hub composer prompts spawn a Today feed task and stay linked
      // so chat activity mirrors back (preview + bubble-to-top). History ids are
      // Universal Search / recents — those are not feed rows.
      if (!id) {
        const newTaskId = `task-new-${Date.now()}`;
        setTaskSections((previous) =>
          createAgentHubTaskFromPrompt(previous, {
            title,
            prompt,
            id: newTaskId,
          }).sections,
        );
        setActiveTaskId(newTaskId);
        openTaskBaselineRef.current = 0;
        pendingCompleteTaskIdRef.current = newTaskId;
      } else {
        setActiveTaskId(null);
      }

      setTaskName(title);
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
      // Universal-search history chat — not a feed task.
      setActiveTaskId(null);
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
      // Queue until Business feed mounts / becomes active after navigation.
      pendingExistingChatIdRef.current = historyId;
    },
    [active, openExistingChatNow],
  );

  const startAgentHubTaskNow = useCallback(
    (task: AgentHubTask, returnPath?: string) => {
      const seededState = task.seededWorkflowId
        ? buildSeededChatForWorkflow(task.seededWorkflowId)
        : null;
      const starterQuestion =
        task.workflowPrompt ?? `Show me details for ${task.title}`;

      // PROTOTYPE: any new (attention) item clears its orange dot when opened then closed
      pendingCompleteTaskIdRef.current =
        task.status === "attention" ? task.id : null;
      returnPathAfterCloseRef.current = returnPath ?? null;

      // Tie this chat to its feed task so new messages sync back to the feed.
      // Messages already present at open (the seed) are the baseline — only
      // messages added beyond it bubble the task to the top of Today.
      setActiveTaskId(task.id);
      openTaskBaselineRef.current = seededState ? seededState.messages.length : 0;

      if (task.mentionIndicator === "unread") {
        setTaskSections((previous) => markAgentHubTaskMentionRead(previous, task.id));
      }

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

  const startAgentHubTask = useCallback(
    (task: AgentHubTask, options?: { returnPath?: string }) => {
      if (active) {
        startAgentHubTaskNow(task, options?.returnPath);
        return;
      }
      // Queue until Business feed mounts / becomes active after navigation.
      pendingAgentHubTaskRef.current = {
        task,
        returnPath: options?.returnPath,
      };
    },
    [active, startAgentHubTaskNow],
  );

  const resetChatToHub = useCallback(() => {
    completePendingTask();
    clearChat();
    setChatScenario(null);
    setSelectedId(null);
    setActiveTaskId(null);
    setTaskName(null);
    setView("hub");
  }, [clearChat, completePendingTask]);

  const closeChat = useCallback(() => {
    const returnPath = returnPathAfterCloseRef.current;
    returnPathAfterCloseRef.current = null;
    resetChatToHub();
    if (returnPath) {
      navigate(returnPath);
    }
  }, [navigate, resetChatToHub]);

  const returnToHub = useCallback(() => {
    returnPathAfterCloseRef.current = null;
    resetChatToHub();
  }, [resetChatToHub]);

  const clearSelection = useCallback(() => setSelectedId(null), []);

  useEffect(() => {
    const wasActive = prevActiveRef.current;
    const becameActive = active && !wasActive;
    const becameInactive = !active && wasActive;

    // Leaving Business feed while a review is open counts as closing it
    if (becameInactive) {
      completePendingTask();
    }

    if (becameActive) {
      const pendingChatId = pendingExistingChatIdRef.current;
      pendingExistingChatIdRef.current = null;
      const pendingTask = pendingAgentHubTaskRef.current;
      pendingAgentHubTaskRef.current = null;

      if (pendingChatId) {
        returnPathAfterCloseRef.current = null;
        openExistingChatNow(pendingChatId);
      } else if (pendingTask) {
        startAgentHubTaskNow(pendingTask.task, pendingTask.returnPath);
      } else {
        returnPathAfterCloseRef.current = null;
        clearChat();
        setChatScenario(null);
        setSelectedId(null);
        setActiveTaskId(null);
        setTaskName(null);
        setView("hub");
      }
    }

    prevActiveRef.current = active;
  }, [active, clearChat, completePendingTask, openExistingChatNow, startAgentHubTaskNow]);

  // Mirror the open task's live chat back onto its feed row: the preview always
  // shows the latest line spoken, and any new message bubbles the task to the
  // top of Today with a "now" timestamp.
  const chatMessages = chat.messages;
  useEffect(() => {
    if (!activeTaskId) {
      return;
    }

    // Latest non-empty line in the thread — regardless of who spoke it.
    let lastMessage: string | undefined;
    for (let i = chatMessages.length - 1; i >= 0; i -= 1) {
      const content = chatMessages[i]?.content?.trim();
      if (content) {
        lastMessage = content;
        break;
      }
    }

    // Messages beyond the count the chat opened with are genuine additions.
    const bumpToNow = chatMessages.length > openTaskBaselineRef.current;

    if (lastMessage === undefined && !bumpToNow) {
      return;
    }

    setTaskSections((previous) =>
      applyAgentHubTaskActivity(previous, activeTaskId, { lastMessage, bumpToNow }),
    );
  }, [chatMessages, activeTaskId]);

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
      toggleAgentHubTaskPin,
      closeChat,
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
      toggleAgentHubTaskPin,
      closeChat,
      returnToHub,
      clearSelection,
    ],
  );

  return (
    <AskSageCopilotContext.Provider value={value}>{children}</AskSageCopilotContext.Provider>
  );
}
