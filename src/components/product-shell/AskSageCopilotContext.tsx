import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate, type NavigateOptions } from "react-router-dom";
import {
  AskSageCopilotContext,
  type AskSageCopilotContextValue,
  type AskSageStartScreen,
  type AskSageView,
} from "../../context/AskSageCopilotContext";
import {
  AGENT_HUB_TASK_SECTIONS,
  AGENT_HUB_INBOX_SECTION_ID,
  applyAgentHubTaskActivity,
  buildAgentHubDisplaySections,
  cloneAgentHubTaskSections,
  completeAgentHubTask,
  countAgentHubAttentionTasks,
  countAgentHubUnreadActivityTasks,
  createAgentHubTaskFromPrompt,
  markAgentHubActivityRead,
  markAgentHubTaskMentionRead,
  toggleAgentHubTaskPin as toggleTaskPinInSections,
  type AgentHubTask,
} from "../../data/agentHubData";
import { AGENT_HUB_RECONCILE_AUTOCATEGORISED_SINCE_LOGIN_SKILL_ID } from "../../data/agentHubComposerSkills";
import { ASK_SAGE_CHAT_HISTORY, initialsFromChatTitle, renameRecentChatItem } from "../../data/askSageCopilotData";
import type { AskSageChatItem } from "../../data/askSageCopilotData";
import { generateTaskNameFromPrompt } from "../../utils/generateTaskName";
import { registerCopilotPageOpener } from "../../utils/copilotPageNavigation";
import { requestCloseDailyBriefing } from "../../utils/openDailyBriefing";
import { formatClockTime } from "../../utils/mockDates";
import {
  buildOutstandingVatHandoffSeededState,
  buildSeededChatForWorkflow,
  inferActiveWorkflowFromMessages,
  shouldPostBankReviewTransaction,
} from "../copilot-sidebar/workflows";
import {
  getOutstandingVatPriyaReplyCanvasIndex,
  hasVatAskPriyaResponse,
  OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE,
  OUTSTANDING_VAT_ASK_PRIYA_TASK_ID,
  type VatAskPriyaStatus,
} from "../../data/vatAskPriyaHandoff";
import { isViewingAsAccountant } from "../../data/productShellNav";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import type {
  CopilotChatScenario,
  CopilotChatSeededState,
} from "../copilot-sidebar/types";
import {
  useCopilotChat,
  type CopilotWorkflowStepResolvedEvent,
} from "../copilot-sidebar/useCopilotChat";
import {
  hasWelcomeInvoiceStyleFlow,
  WELCOME_ONBOARDING_RESPONSE_PRESET,
} from "../copilot-sidebar/welcomeOnboardingChat";
import { useBankTransactions } from "../../context/BankTransactionsContext";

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
  const { pathname } = useLocation();
  const { mode, audience } = useNavigationPreferences();
  const [view, setView] = useState<AskSageView>("hub");
  const [startScreen, setStartScreen] = useState<AskSageStartScreen>("copilot");
  const prevActiveRef = useRef(false);
  const pendingNewChatStartScreenRef = useRef<AskSageStartScreen>("copilot");
  const [taskName, setTaskName] = useState<string | null>(null);
  const [chatScenario, setChatScenario] = useState<CopilotChatScenario | null>(null);
  /** Seed history plus chats archived when starting a new conversation. */
  const [recentChats, setRecentChats] = useState<AskSageChatItem[]>(() => [
    ...ASK_SAGE_CHAT_HISTORY,
  ]);
  const recentChatsRef = useRef(recentChats);
  recentChatsRef.current = recentChats;
  /** Stable id for an untitled in-progress chat so sync/archive don't spawn duplicates. */
  const sessionChatIdRef = useRef<string | null>(null);
  const [vatPriorityStage, setVatPriorityStage] = useState<
    AskSageCopilotContextValue["vatPriorityStage"]
  >("outstanding");
  const [vatAskPriyaStatus, setVatAskPriyaStatus] = useState<VatAskPriyaStatus>("idle");
  const [copilotNavOpen, setCopilotNavOpen] = useState(false);
  const [copilotPresentation, setCopilotPresentation] =
    useState<AskSageCopilotContextValue["copilotPresentation"]>("docked");
  const [copilotDockMaximized, setCopilotDockMaximized] = useState(false);
  const [copilotPageRevealNonce, setCopilotPageRevealNonce] = useState(0);
  const copilotPresentationRef = useRef(copilotPresentation);
  const copilotDockMaximizedRef = useRef(copilotDockMaximized);
  copilotPresentationRef.current = copilotPresentation;
  copilotDockMaximizedRef.current = copilotDockMaximized;
  const { postTransaction } = useBankTransactions();
  const handleWorkflowStepResolved = useCallback(({
    workflowId,
    workflowStepId,
    resolvedWorkflowStepId,
    userText,
  }: CopilotWorkflowStepResolvedEvent) => {
    if (
      workflowId === "outstanding-vat-actions" &&
      resolvedWorkflowStepId === "unassigned-payment-ask-priya"
    ) {
      setVatAskPriyaStatus("awaiting");
    } else if (
      workflowId === "outstanding-vat-actions" &&
      resolvedWorkflowStepId === "unassigned-payment-priya-reply"
    ) {
      setVatAskPriyaStatus("replied");
    }

    if (
      resolvedWorkflowStepId === "reverse-charge-apply-changes" ||
      resolvedWorkflowStepId === "reverse-charge-accountant-apply-changes"
    ) {
      setVatPriorityStage("scheme");
    } else if (
      resolvedWorkflowStepId === "vat-scheme-review-change" ||
      resolvedWorkflowStepId === "vat-scheme-keep-current"
    ) {
      setVatPriorityStage("complete");
    }

    if (
      workflowId !== "bank-transactions-review"
      || !workflowStepId.startsWith("bank-review-pending-")
      || !shouldPostBankReviewTransaction(userText)
    ) {
      return;
    }

    postTransaction(workflowStepId.replace("bank-review-pending-", ""));
  }, [postTransaction]);
  const chat = useCopilotChat(active, chatScenario, handleWorkflowStepResolved);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [taskSections, setTaskSections] = useState(() =>
    cloneAgentHubTaskSections(AGENT_HUB_TASK_SECTIONS),
  );
  /** Feed task whose Copilot chat is currently open — used to mirror chat activity back to the feed */
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  /** Synchronous mirror used by close handlers before React has committed the latest state. */
  const activeTaskIdRef = useRef<string | null>(null);
  /** Conversation snapshots let Recent activity restore the exact chat and canvas state. */
  const taskChatSnapshotsRef = useRef<Map<string, CopilotChatSeededState>>(
    new Map(),
  );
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
  /** PROTOTYPE: blank chat requested before navigation reaches the Business feed. */
  const pendingNewChatRef = useRef(false);
  /** PROTOTYPE: agent hub task to open once Business feed becomes active (e.g. Ask Copilot from invoice detail). */
  const pendingAgentHubTaskRef = useRef<PendingAgentHubTask | null>(null);
  /** When set, closing Copilot navigates here instead of staying on the hub. */
  const returnPathAfterCloseRef = useRef<string | null>(null);
  const { setQuestion, handleSend, clearChat } = chat;

  const businessFeedBadgeCount = useMemo(
    () => countAgentHubAttentionTasks(taskSections),
    [taskSections],
  );

  const activityUnreadBadgeCount = useMemo(
    () => countAgentHubUnreadActivityTasks(taskSections),
    [taskSections],
  );

  const displayTaskSections = useMemo(
    () => buildAgentHubDisplaySections(taskSections),
    [taskSections],
  );

  const activeTaskName = useMemo(
    () =>
      activeTaskId
        ? taskSections
            .flatMap((section) => section.tasks)
            .find((task) => task.id === activeTaskId)?.title ?? null
        : null,
    [activeTaskId, taskSections],
  );
  const displayedTaskName = activeTaskName ?? taskName;

  const completePendingTask = useCallback(() => {
    // The pending marker is the normal path. The active task is a deliberate
    // fallback for seeded workflows, whose setup can span multiple React renders.
    const taskId =
      pendingCompleteTaskIdRef.current ?? activeTaskIdRef.current;
    if (!taskId) {
      return;
    }

    pendingCompleteTaskIdRef.current = null;
    activeTaskIdRef.current = null;
    setTaskSections((previous) => {
      const completedSections = completeAgentHubTask(previous, taskId);
      return taskId.startsWith("task-action-")
        ? applyAgentHubTaskActivity(completedSections, taskId, {
            bumpToNow: true,
          })
        : completedSections;
    });
  }, []);

  const saveActiveTaskChatSnapshot = useCallback(() => {
    const taskId = activeTaskIdRef.current;
    if (!taskId || chat.messages.length === 0) {
      return;
    }

    const priyaReplyCanvasIndex =
      taskId === OUTSTANDING_VAT_ASK_PRIYA_TASK_ID && hasVatAskPriyaResponse(vatAskPriyaStatus)
        ? getOutstandingVatPriyaReplyCanvasIndex(chat.messages)
        : undefined;
    const canvasMessageIndex =
      priyaReplyCanvasIndex ??
      (typeof chat.openCanvasIndex === "number" ? chat.openCanvasIndex : undefined);

    taskChatSnapshotsRef.current.set(taskId, {
      messages: [...chat.messages],
      activeWorkflow:
        chat.activeWorkflow ?? inferActiveWorkflowFromMessages(chat.messages) ?? undefined,
      ...(typeof canvasMessageIndex === "number" ? { canvasMessageIndex } : {}),
    });
  }, [chat.activeWorkflow, chat.messages, chat.openCanvasIndex, vatAskPriyaStatus]);

  /**
   * Upsert the current thread into Recents so the chat list / New chat /
   * switching chats don't lose work. No-op when there's nothing to name yet.
   */
  const syncCurrentChatToRecents = useCallback(() => {
    if (chat.messages.length === 0) {
      return;
    }

    const firstUserMessage = chat.messages.find((message) => message.role === "user");
    const title =
      taskName && taskName !== "New chat"
        ? taskName
        : firstUserMessage?.content
          ? generateTaskNameFromPrompt(firstUserMessage.content)
          : null;

    // Still a blank "New chat" with no user turn — nothing to list yet.
    if (!title) {
      return;
    }

    const id =
      selectedId ??
      activeTaskIdRef.current ??
      sessionChatIdRef.current ??
      `session-${Date.now()}`;
    sessionChatIdRef.current = id;
    if (selectedId !== id) {
      setSelectedId(id);
    }
    if (!taskName || taskName === "New chat") {
      setTaskName(title);
    }

    const canvasMessageIndex =
      typeof chat.openCanvasIndex === "number" ? chat.openCanvasIndex : undefined;

    const entry: AskSageChatItem = {
      id,
      title,
      meta: "Today",
      initials: initialsFromChatTitle(title),
      prompt: firstUserMessage?.content ?? title,
      seededState: {
        messages: [...chat.messages],
        activeWorkflow:
          chat.activeWorkflow ?? inferActiveWorkflowFromMessages(chat.messages) ?? undefined,
        ...(typeof canvasMessageIndex === "number" ? { canvasMessageIndex } : {}),
      },
    };

    setRecentChats((previous) => [entry, ...previous.filter((item) => item.id !== entry.id)]);
  }, [
    chat.activeWorkflow,
    chat.messages,
    chat.openCanvasIndex,
    selectedId,
    taskName,
  ]);

  /** Alias used when leaving the thread (New chat / switch) — same upsert. */
  const archiveCurrentChatToRecents = syncCurrentChatToRecents;

  const toggleAgentHubTaskPin = useCallback((taskId: string) => {
    setTaskSections((previous) => toggleTaskPinInSections(previous, taskId));
  }, []);

  /** Same inline-rename behaviour as client folders — trim, reject blank, update list. */
  const renameRecentChat = useCallback(
    (chatId: string, title: string) => {
      const trimmed = title.trim();
      setRecentChats((previous) => renameRecentChatItem(previous, chatId, title) ?? previous);
      if (trimmed && selectedId === chatId) {
        setTaskName(trimmed);
      }
    },
    [selectedId],
  );

  const applyPrompt = useCallback(
    (prompt: string, id?: string) => {
      setQuestion(prompt);
      setSelectedId(id ?? null);
    },
    [setQuestion],
  );

  const resolveTaskName = useCallback((prompt: string, historyId?: string) => {
    if (historyId) {
      const historyItem = recentChatsRef.current.find((item) => item.id === historyId);
      if (historyItem) return historyItem.title;
    }

    return generateTaskNameFromPrompt(prompt);
  }, []);

  /**
   * Start a blank Copilot chat in the current presentation.
   * Docked sidebar stays docked; fullscreen / maximised stays full width.
   * Archives the open thread to Recents first.
   */
  const openNewChatNow = useCallback((nextStartScreen: AskSageStartScreen = "copilot") => {
    saveActiveTaskChatSnapshot();
    archiveCurrentChatToRecents();
    completePendingTask();
    returnPathAfterCloseRef.current = null;
    clearChat();
    setChatScenario(null);
    setSelectedId(null);
    sessionChatIdRef.current = null;
    activeTaskIdRef.current = null;
    setActiveTaskId(null);
    openTaskBaselineRef.current = 0;
    setTaskName("New chat");
    setStartScreen(nextStartScreen);
    setView("chat");
    // Blank thread — drop any page-level daily briefing left from the prior chat.
    requestCloseDailyBriefing();
    // Do not change copilotPresentation or copilotDockMaximized — New chat
    // stays in the sidebar or full-width view the user already has open.
  }, [archiveCurrentChatToRecents, clearChat, completePendingTask, saveActiveTaskChatSnapshot]);

  const openNewChat = useCallback(() => {
    if (active) {
      openNewChatNow();
      return;
    }

    pendingNewChatStartScreenRef.current = "copilot";
    pendingNewChatRef.current = true;
  }, [active, openNewChatNow]);

  const openHelpChat = useCallback(() => {
    if (view === "chat") {
      setStartScreen("help");
      return;
    }

    if (active) {
      openNewChatNow("help");
      return;
    }

    pendingNewChatStartScreenRef.current = "help";
    pendingNewChatRef.current = true;
  }, [active, openNewChatNow, view]);

  /** Reopen the panel with the current thread intact (after soft close). */
  const reopenChat = useCallback(() => {
    setView("chat");
  }, []);

  const openChatScenario = useCallback(
    (scenario: CopilotChatScenario, title?: string) => {
      saveActiveTaskChatSnapshot();
      archiveCurrentChatToRecents();
      completePendingTask();
      returnPathAfterCloseRef.current = null;
      clearChat();
      setSelectedId(null);
      activeTaskIdRef.current = null;
      setActiveTaskId(null);
      openTaskBaselineRef.current = scenario.seededState?.messages.length ?? 0;
      setTaskName(title ?? scenario.title);
      setChatScenario({
        ...scenario,
        id: `${scenario.id}-${Date.now()}`,
      });
      setView("chat");
    },
    [archiveCurrentChatToRecents, clearChat, completePendingTask, saveActiveTaskChatSnapshot],
  );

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
        activeTaskIdRef.current = newTaskId;
        setActiveTaskId(newTaskId);
        openTaskBaselineRef.current = 0;
        pendingCompleteTaskIdRef.current = newTaskId;
      } else {
        activeTaskIdRef.current = null;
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
      const historyItem = recentChatsRef.current.find((item) => item.id === historyId);
      if (!historyItem) return;

      saveActiveTaskChatSnapshot();
      archiveCurrentChatToRecents();

      const seededState =
        historyItem.seededState ??
        (historyItem.seededWorkflowId
          ? buildSeededChatForWorkflow(historyItem.seededWorkflowId)
          : null);

      clearChat();
      setSelectedId(historyItem.id);
      sessionChatIdRef.current = historyItem.id;
      // Universal-search history chat — not a feed task.
      activeTaskIdRef.current = null;
      setActiveTaskId(null);
      setTaskName(historyItem.title);
      setView("chat");

      if (seededState) {
        setChatScenario({
          id: `history-${historyItem.id}-${Date.now()}`,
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
    [archiveCurrentChatToRecents, clearChat, handleSend, saveActiveTaskChatSnapshot],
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
      const savedChatState = taskChatSnapshotsRef.current.get(task.id);
      const seededState =
        savedChatState ??
        task.seededState ??
        (task.seededWorkflowId
          ? buildSeededChatForWorkflow(task.seededWorkflowId)
          : null);
      const starterQuestion =
        task.workflowPrompt ?? `Show me details for ${task.title}`;

      // PROTOTYPE: any new (attention) item clears its orange dot when opened then closed
      pendingCompleteTaskIdRef.current =
        task.status === "attention" ? task.id : null;
      returnPathAfterCloseRef.current = returnPath ?? null;

      // Tie this chat to its feed task so new messages sync back to the feed.
      // Messages already present at open (the seed) are the baseline — only
      // messages added beyond it bubble the task to the top of Today.
      activeTaskIdRef.current = task.id;
      setActiveTaskId(task.id);

      if (task.mentionIndicator === "unread") {
        setTaskSections((previous) => markAgentHubTaskMentionRead(previous, task.id));
      }

      if (task.activityUnread) {
        setTaskSections((previous) => markAgentHubActivityRead(previous, task.id));
      }

      clearChat();
      setSelectedId(null);
      sessionChatIdRef.current = null;
      setTaskName(task.title);
      setView("chat");

      if (seededState) {
        // Daily briefing should show the ask in chat (typed prompt or pod CTA),
        // not only the assistant reply.
        let nextSeeded = seededState;
        if (task.seededWorkflowId === "daily-health-brief") {
          const replyMessages =
            seededState.messages[0]?.role === "user"
              ? seededState.messages.slice(1)
              : seededState.messages;
          nextSeeded = {
            ...seededState,
            messages: [
              { role: "user", content: starterQuestion },
              ...replyMessages,
            ],
            canvasMessageIndex: 1,
          };
        }

        openTaskBaselineRef.current = nextSeeded.messages.length;
        setChatScenario({
          id: `agent-hub-task-${task.id}`,
          title: task.title,
          intro: "",
          starterQuestion,
          seededState: nextSeeded,
          ...(hasWelcomeInvoiceStyleFlow(nextSeeded.messages)
            ? { responsePreset: WELCOME_ONBOARDING_RESPONSE_PRESET }
            : {}),
        });
        return;
      }

      openTaskBaselineRef.current = 0;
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

  const runCopilotAction = useCallback(
    (actionId: string, prompt: string) => {
      if (actionId === AGENT_HUB_RECONCILE_AUTOCATEGORISED_SINCE_LOGIN_SKILL_ID) {
        const now = new Date();
        const taskId = "composer-reconcile-autocategorised";
        taskChatSnapshotsRef.current.delete(taskId);
        startAgentHubTaskNow({
          id: taskId,
          title: "Auto-reconciled since last login",
          timestamp: formatClockTime(now.getHours(), now.getMinutes()),
          daysAgo: 0,
          lastMessage: prompt,
          status: "attention",
          workflowPrompt: prompt,
          seededWorkflowId: "bank-transactions-review",
        });
        return;
      }

      if (actionId !== "create-invoice") {
        sendPrompt(prompt);
        return;
      }

      const now = new Date();
      const task: AgentHubTask = {
        id: "task-action-create-invoice",
        title: "Create a sales invoice",
        actionedBy: { type: "copilot", label: "Copilot" },
        timestamp: formatClockTime(now.getHours(), now.getMinutes()),
        daysAgo: 0,
        lastActivityAt: now.getTime(),
        lastMessage: "Copilot is gathering the invoice details.",
        status: "attention",
        workflowPrompt: prompt,
        seededWorkflowId: "create-invoice-canny-cakes",
      };

      // PROTOTYPE: keep one activity row for this demo action if it is run again.
      setTaskSections((previous) => {
        const withoutPreviousRun = previous.map((section) => ({
          ...section,
          tasks: section.tasks.filter((item) => item.id !== task.id),
        }));
        const inbox = withoutPreviousRun.find(
          (section) => section.id === AGENT_HUB_INBOX_SECTION_ID,
        );

        if (!inbox) {
          return [
            {
              id: AGENT_HUB_INBOX_SECTION_ID,
              title: "Inbox",
              tasks: [task],
            },
            ...withoutPreviousRun,
          ];
        }

        return withoutPreviousRun.map((section) =>
          section.id === AGENT_HUB_INBOX_SECTION_ID
            ? { ...section, tasks: [task, ...section.tasks] }
            : section,
        );
      });

      // Start this as a fresh conversation. The stored task keeps its seeded
      // workflow so the finished invoice remains recoverable from Recent activity.
      taskChatSnapshotsRef.current.delete(task.id);
      startAgentHubTaskNow({ ...task, seededWorkflowId: undefined });
    },
    [sendPrompt, startAgentHubTaskNow],
  );

  const markVatAskPriyaSeenIfNeeded = useCallback(() => {
    if (vatAskPriyaStatus !== "replied") {
      return;
    }
    if (activeTaskIdRef.current !== OUTSTANDING_VAT_ASK_PRIYA_TASK_ID) {
      return;
    }
    if (isViewingAsAccountant({ mode, audience, pathname })) {
      return;
    }
    setVatAskPriyaStatus("seen");
  }, [audience, mode, pathname, vatAskPriyaStatus]);

  const resetChatToHub = useCallback(() => {
    saveActiveTaskChatSnapshot();
    markVatAskPriyaSeenIfNeeded();
    completePendingTask();
    clearChat();
    setChatScenario(null);
    setSelectedId(null);
    activeTaskIdRef.current = null;
    setActiveTaskId(null);
    setTaskName(null);
    setView("hub");
  }, [
    clearChat,
    completePendingTask,
    markVatAskPriyaSeenIfNeeded,
    saveActiveTaskChatSnapshot,
  ]);

  const openOutstandingVatActionsChatNow = useCallback(() => {
    const savedChatState = taskChatSnapshotsRef.current.get(
      OUTSTANDING_VAT_ASK_PRIYA_TASK_ID,
    );
    const seededState =
      savedChatState ??
      (vatAskPriyaStatus === "awaiting"
        ? buildOutstandingVatHandoffSeededState("awaiting")
        : hasVatAskPriyaResponse(vatAskPriyaStatus)
          ? buildOutstandingVatHandoffSeededState("replied")
          : buildSeededChatForWorkflow("outstanding-vat-actions"));

    if (!seededState) {
      return;
    }

    if (!seededState.activeWorkflow) {
      seededState.activeWorkflow = inferActiveWorkflowFromMessages(seededState.messages);
    }

    if (hasVatAskPriyaResponse(vatAskPriyaStatus)) {
      const priyaReplyCanvasIndex = getOutstandingVatPriyaReplyCanvasIndex(
        seededState.messages,
      );
      if (priyaReplyCanvasIndex !== undefined) {
        seededState.canvasMessageIndex = priyaReplyCanvasIndex;
      }
    }

    pendingCompleteTaskIdRef.current = null;
    returnPathAfterCloseRef.current = null;
    activeTaskIdRef.current = OUTSTANDING_VAT_ASK_PRIYA_TASK_ID;
    setActiveTaskId(OUTSTANDING_VAT_ASK_PRIYA_TASK_ID);
    openTaskBaselineRef.current = seededState.messages.length;

    clearChat();
    setSelectedId(null);
    setTaskName(OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE);
    setView("chat");
    setChatScenario({
      id: `vat-${OUTSTANDING_VAT_ASK_PRIYA_TASK_ID}-${Date.now()}`,
      title: OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE,
      intro: "",
      starterQuestion: "",
      seededState,
    });
  }, [clearChat, vatAskPriyaStatus]);

  const openOutstandingVatActionsChat = useCallback(() => {
    if (active) {
      openOutstandingVatActionsChatNow();
      return;
    }
    pendingAgentHubTaskRef.current = {
      task: {
        id: OUTSTANDING_VAT_ASK_PRIYA_TASK_ID,
        title: OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE,
        timestamp: "",
        daysAgo: 0,
        lastMessage: "",
        status: "attention",
        seededWorkflowId: "outstanding-vat-actions",
        workflowPrompt: "Review the outstanding VAT actions",
      },
    };
  }, [active, openOutstandingVatActionsChatNow]);

  /**
   * Hide Copilot but keep the in-memory thread so reopening restores it.
   * New chat is what archives + clears; Close only dismisses the panel.
   */
  const closeChat = useCallback(() => {
    const returnPath = returnPathAfterCloseRef.current;
    returnPathAfterCloseRef.current = null;
    saveActiveTaskChatSnapshot();
    markVatAskPriyaSeenIfNeeded();
    completePendingTask();
    setCopilotNavOpen(false);
    setCopilotPresentation("docked");
    setCopilotDockMaximized(false);
    setView("hub");
    if (returnPath) {
      navigate(returnPath);
    }
  }, [
    completePendingTask,
    markVatAskPriyaSeenIfNeeded,
    navigate,
    saveActiveTaskChatSnapshot,
  ]);

  /**
   * Open a product route beside Copilot. From fullscreen chat we land the dock
   * already maximised (so it stays full-bleed), then the dock workspace restores
   * with the shared rail shrink — page slides open on the left with a 4px gap.
   */
  const openPageFromCopilot = useCallback(
    (path: string, options?: NavigateOptions) => {
      const wasFullscreen = copilotPresentationRef.current === "fullscreen";
      const wasMaximized = copilotDockMaximizedRef.current;

      if (wasFullscreen) {
        // Seed maximised while still fullscreen so the dock mounts at full width
        // (no expand animation). Workspace then freezes the page width and restores.
        setCopilotDockMaximized(true);
        setCopilotPresentation("docked");
        navigate(path, options);
        setCopilotPageRevealNonce((nonce) => nonce + 1);
        return;
      }

      navigate(path, options);
      if (wasMaximized) {
        setCopilotDockMaximized(false);
      }
    },
    [navigate],
  );

  useEffect(() => {
    registerCopilotPageOpener(openPageFromCopilot);
    return () => registerCopilotPageOpener(null);
  }, [openPageFromCopilot]);

  const returnToHub = useCallback(() => {
    returnPathAfterCloseRef.current = null;
    setCopilotDockMaximized(false);
    // Docked Copilot stays open while the user moves around the app — resetting
    // to hub would unmount the rail. Only explicit close / header toggle does that.
    if (view === "chat" && copilotPresentation === "docked") {
      return;
    }
    setCopilotPresentation("docked");
    resetChatToHub();
  }, [copilotPresentation, resetChatToHub, view]);

  const openCopilotNav = useCallback(() => {
    setCopilotNavOpen(true);
  }, []);

  const closeCopilotNav = useCallback(() => {
    setCopilotNavOpen(false);
  }, []);

  const dismissChatIfOpen = useCallback(() => {
    if (view !== "chat") return;
    // Docked rail persists across primary nav — do not close on route changes.
    if (copilotPresentation === "docked") return;
    returnToHub();
  }, [copilotPresentation, returnToHub, view]);

  const clearSelection = useCallback(() => setSelectedId(null), []);

  // Escape closes fullscreen Copilot; docked stays open until Close / header toggle.
  useEffect(() => {
    if (view !== "chat") return;
    if (copilotPresentation === "docked") return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (event.defaultPrevented) return;

      // Let nested overlays / menus handle Escape first.
      if (document.querySelector(".ask-sage__recents-menu")) return;
      if (document.querySelector(".barclays-connect-mock")) return;
      if (document.querySelector(".product-shell-card-dialog__overlay")) return;
      if (document.querySelector(".keyboard-shortcuts__overlay")) return;
      if (chat.quickPickOpen) return;

      event.preventDefault();
      event.stopPropagation();
      closeChat();
    };

    window.addEventListener("keydown", closeOnEscape, true);
    return () => window.removeEventListener("keydown", closeOnEscape, true);
  }, [chat.quickPickOpen, closeChat, copilotPresentation, view]);

  useEffect(() => {
    const wasActive = prevActiveRef.current;
    const becameActive = active && !wasActive;
    const becameInactive = !active && wasActive;

    // Leaving Business feed while a review is open counts as closing it
    if (becameInactive) {
      saveActiveTaskChatSnapshot();
      completePendingTask();
    }

    if (becameActive) {
      const pendingNewChat = pendingNewChatRef.current;
      pendingNewChatRef.current = false;
      const pendingChatId = pendingExistingChatIdRef.current;
      pendingExistingChatIdRef.current = null;
      const pendingTask = pendingAgentHubTaskRef.current;
      pendingAgentHubTaskRef.current = null;

      if (pendingNewChat) {
        openNewChatNow(pendingNewChatStartScreenRef.current);
      } else if (pendingChatId) {
        returnPathAfterCloseRef.current = null;
        openExistingChatNow(pendingChatId);
      } else if (pendingTask) {
        startAgentHubTaskNow(pendingTask.task, pendingTask.returnPath);
      } else {
        returnPathAfterCloseRef.current = null;
        clearChat();
        setChatScenario(null);
        setSelectedId(null);
        activeTaskIdRef.current = null;
        setActiveTaskId(null);
        setTaskName(null);
        setView("hub");
      }
    }

    prevActiveRef.current = active;
  }, [
    active,
    clearChat,
    completePendingTask,
    openNewChatNow,
    openExistingChatNow,
    saveActiveTaskChatSnapshot,
    startAgentHubTaskNow,
  ]);

  // PROTOTYPE: once the first user message lands, replace "New chat" with a
  // generated title so the header and conversation list have a real name.
  useEffect(() => {
    if (taskName && taskName !== "New chat") {
      return;
    }
    const firstUserMessage = chat.messages.find((message) => message.role === "user");
    if (!firstUserMessage?.content?.trim()) {
      return;
    }
    setTaskName(generateTaskNameFromPrompt(firstUserMessage.content));
  }, [chat.messages, taskName]);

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
    const generatedInvoiceMessage = [...chatMessages]
      .reverse()
      .find(
        (message) =>
          message.role === "assistant" &&
          message.workflowId === "create-invoice-guided" &&
          message.invoiceDocument,
      );
    const generatedTaskTitle = generatedInvoiceMessage?.invoiceDocument
      ? `Sales Invoice for ${generatedInvoiceMessage.invoiceDocument.billTo.name}`
      : undefined;

    if (lastMessage === undefined && !bumpToNow && !generatedTaskTitle) {
      return;
    }

    setTaskSections((previous) =>
      applyAgentHubTaskActivity(previous, activeTaskId, {
        lastMessage,
        bumpToNow,
        title: generatedTaskTitle,
      }),
    );
  }, [chatMessages, activeTaskId]);

  const value = useMemo<AskSageCopilotContextValue>(
    () => ({
      chat,
      view,
      startScreen,
      setStartScreen,
      taskName: displayedTaskName,
      selectedId,
      taskSections: displayTaskSections,
      businessFeedBadgeCount,
      activityUnreadBadgeCount,
      vatPriorityStage,
      vatAskPriyaStatus,
      openOutstandingVatActionsChat,
      applyPrompt,
      sendPrompt,
      runCopilotAction,
      openNewChat,
      openHelpChat,
      reopenChat,
      recentChats,
      syncCurrentChatToRecents,
      renameRecentChat,
      openChatScenario,
      openExistingChat,
      startAgentHubTask,
      toggleAgentHubTaskPin,
      closeChat,
      returnToHub,
      dismissChatIfOpen,
      clearSelection,
      copilotNavOpen,
      openCopilotNav,
      closeCopilotNav,
      copilotPresentation,
      setCopilotPresentation,
      copilotDockMaximized,
      setCopilotDockMaximized,
      openPageFromCopilot,
      copilotPageRevealNonce,
    }),
    [
      chat,
      view,
      startScreen,
      setStartScreen,
      displayedTaskName,
      selectedId,
      displayTaskSections,
      businessFeedBadgeCount,
      activityUnreadBadgeCount,
      vatPriorityStage,
      vatAskPriyaStatus,
      openOutstandingVatActionsChat,
      applyPrompt,
      sendPrompt,
      runCopilotAction,
      openNewChat,
      openHelpChat,
      reopenChat,
      recentChats,
      syncCurrentChatToRecents,
      renameRecentChat,
      openChatScenario,
      openExistingChat,
      startAgentHubTask,
      toggleAgentHubTaskPin,
      closeChat,
      returnToHub,
      dismissChatIfOpen,
      clearSelection,
      copilotNavOpen,
      openCopilotNav,
      closeCopilotNav,
      copilotPresentation,
      copilotDockMaximized,
      openPageFromCopilot,
      copilotPageRevealNonce,
    ],
  );

  return (
    <AskSageCopilotContext.Provider value={value}>{children}</AskSageCopilotContext.Provider>
  );
}
