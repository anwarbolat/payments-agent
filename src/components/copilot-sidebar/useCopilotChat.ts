import { useState, useEffect, useRef, useMemo } from "react";
import {
  GETTING_STARTED_CANVAS_TITLE,
  COPILOT_TEXTAREA_ID,
} from "./constants";
import { CANVAS_VIEWS, WELCOME_PROMPT_OPTIONS } from "./mockData";
import {
  FEATURED_WORKFLOW_PROMPTS,
  findWorkflowForMessage,
  resolveWorkflowStep,
  startWorkflow,
  workflowHasMoreSteps,
} from "./workflows";
import { pickRandom, focusCopilotTextarea } from "./utils";
import type { ActiveWorkflowState, CopilotMessage, OpenCanvasIndex } from "./types";

export function useCopilotChat(chatSidebarOpen: boolean) {
  const [openCanvasIndex, setOpenCanvasIndex] = useState<OpenCanvasIndex>(null);
  const [isCanvasExpanded, setIsCanvasExpanded] = useState(false);
  const [isCanvasLoading, setIsCanvasLoading] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [activeWorkflow, setActiveWorkflow] = useState<ActiveWorkflowState | null>(null);
  const [pagerPage, setPagerPage] = useState(1);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState(0);
  const [welcomeSuggestionsKey, setWelcomeSuggestionsKey] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [chatPosition, setChatPosition] = useState<"left" | "right">("left");

  const latestOpenBtnRef = useRef<HTMLButtonElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [chatScrolled, setChatScrolled] = useState(false);
  const prevWaitingRef = useRef(false);
  const prevChatSidebarOpenRef = useRef(false);
  const openCanvasIndexRef = useRef(openCanvasIndex);
  openCanvasIndexRef.current = openCanvasIndex;
  const canvasWasClosedRef = useRef(true);
  const prevIsCanvasLoadingRef = useRef(isCanvasLoading);

  const canvasOpen = openCanvasIndex !== null;
  const isFullScreen = isCanvasExpanded;

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    const wasWaiting = prevWaitingRef.current;
    prevWaitingRef.current = isWaitingForResponse;

    if (!wasWaiting || isWaitingForResponse) {
      return;
    }

    const id = window.setTimeout(() => {
      const ta = document.getElementById(COPILOT_TEXTAREA_ID) as HTMLTextAreaElement | null;
      if (ta && document.activeElement === ta) {
        return;
      }
      if (openCanvasIndexRef.current !== null) {
        focusCopilotTextarea();
        return;
      }
      try {
        latestOpenBtnRef.current?.focus({ preventScroll: true });
      } catch {
        latestOpenBtnRef.current?.focus();
      }
    }, 100);
    return () => window.clearTimeout(id);
  }, [isWaitingForResponse]);

  useEffect(() => {
    if (canvasWasClosedRef.current && openCanvasIndex !== null) {
      const id = window.setTimeout(focusCopilotTextarea, 0);
      canvasWasClosedRef.current = false;
      return () => window.clearTimeout(id);
    }
    if (openCanvasIndex === null) {
      canvasWasClosedRef.current = true;
    }
  }, [openCanvasIndex]);

  useEffect(() => {
    const wasLoading = prevIsCanvasLoadingRef.current;
    prevIsCanvasLoadingRef.current = isCanvasLoading;

    if (!wasLoading || isCanvasLoading || openCanvasIndex === null) {
      return;
    }

    const id = window.setTimeout(focusCopilotTextarea, 0);
    return () => window.clearTimeout(id);
  }, [isCanvasLoading, openCanvasIndex]);

  useEffect(() => {
    const justOpened = chatSidebarOpen && !prevChatSidebarOpenRef.current;
    prevChatSidebarOpenRef.current = chatSidebarOpen;
    if (!justOpened) return;

    const id = window.setTimeout(focusCopilotTextarea, 200);
    return () => window.clearTimeout(id);
  }, [chatSidebarOpen]);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      setChatScrolled(false);
    }
  }, [messages.length, isWaitingForResponse]);

  const handleChatScroll = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 2;
    setChatScrolled(!isAtBottom);
  };

  const welcomeSuggestions = useMemo(
    () =>
      pickRandom(
        WELCOME_PROMPT_OPTIONS.filter((label) => !FEATURED_WORKFLOW_PROMPTS.includes(label as (typeof FEATURED_WORKFLOW_PROMPTS)[number])),
        2
      ),
    [welcomeSuggestionsKey]
  );

  const featuredWorkflowPrompts = useMemo(() => [...FEATURED_WORKFLOW_PROMPTS], []);

  const gettingStartedPrompts = useMemo(
    () =>
      openCanvasIndex === "getting-started"
        ? WELCOME_PROMPT_OPTIONS.filter(
            (label) =>
              !welcomeSuggestions.includes(label) &&
              !(featuredWorkflowPrompts as readonly string[]).includes(label)
          )
        : [],
    [openCanvasIndex, welcomeSuggestions, featuredWorkflowPrompts]
  );

  const clearChat = () => {
    setMessages([]);
    setQuestion("");
    setActiveWorkflow(null);
    setOpenCanvasIndex(null);
    setIsCanvasExpanded(false);
    setWelcomeSuggestionsKey((k) => k + 1);
  };

  const openGettingStarted = () => {
    setIsCanvasExpanded(false);
    setIsCanvasLoading(true);
    setOpenCanvasIndex("getting-started");
    window.setTimeout(() => setIsCanvasLoading(false), 2000);
  };

  const closeChatSidebar = () => {
    setOpenCanvasIndex(null);
    setIsCanvasExpanded(false);
  };

  const handleSend = (messageOverride?: string) => {
    const fromSuggestion = typeof messageOverride === "string";
    const text = fromSuggestion ? messageOverride : question;
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: trimmed,
      },
    ]);
    setQuestion("");
    setIsWaitingForResponse(true);
    setLoadingPhase(0);
    window.setTimeout(() => setLoadingPhase(1), 1000);
    window.setTimeout(() => setLoadingPhase(2), 2000);

    if (trimmed === "Learn more about Sage Copilot") {
      window.setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Here’s how Sage Copilot can help you manage your finances.",
            cardTitle: GETTING_STARTED_CANVAS_TITLE,
            cardTimestamp: "Today, 4:52 p.m.",
            canvasTitle: GETTING_STARTED_CANVAS_TITLE,
          },
        ]);
        setIsWaitingForResponse(false);
        window.setTimeout(() => {
          setIsCanvasLoading(true);
          setOpenCanvasIndex("getting-started");
          window.setTimeout(() => setIsCanvasLoading(false), 2000);
        }, 0);
      }, 3000);
      return;
    }

    const workflowAtSend = activeWorkflow;

    window.setTimeout(() => {
      const matchedWorkflow = findWorkflowForMessage(trimmed);
      const workflowResult =
        workflowAtSend &&
        workflowHasMoreSteps(workflowAtSend.workflowId, workflowAtSend.stepIndex)
          ? resolveWorkflowStep(workflowAtSend, trimmed)
          : matchedWorkflow
          ? startWorkflow(matchedWorkflow, trimmed)
          : null;

      if (workflowResult) {
        setActiveWorkflow(workflowResult.nextWorkflowState);
        setMessages((prev) => {
          const newMessage: CopilotMessage = {
            role: "assistant",
            ...workflowResult.assistantMessage,
          };
          const next = [...prev, newMessage];

          if (
            workflowResult.opensCanvas &&
            (newMessage.invoices != null ||
              newMessage.profitChartData != null ||
              newMessage.invoiceDocument != null)
          ) {
            const newCanvasIndex = next.length - 1;
            window.setTimeout(() => {
              setIsCanvasLoading(true);
              setOpenCanvasIndex(newCanvasIndex);
              window.setTimeout(() => setIsCanvasLoading(false), 2000);
            }, 0);
          }

          return next;
        });
        setIsWaitingForResponse(false);
        return;
      }

      if (workflowAtSend) {
        setActiveWorkflow(null);
      }

      const dataResponseCount = messages.filter(
        (m) => m.role === "assistant" && (m.invoices != null || m.profitChartData != null)
      ).length;
      const viewIndex = dataResponseCount % CANVAS_VIEWS.length;
      const view = CANVAS_VIEWS[viewIndex];

      setMessages((prev) => {
        const newMessage: CopilotMessage = {
          role: "assistant",
          content: view.text,
          cardTitle: view.cardTitle,
          cardTimestamp: view.cardTimestamp,
          canvasTitle: view.canvasTitle,
          invoices: "invoices" in view ? view.invoices : undefined,
          totalRecords: "totalRecords" in view ? view.totalRecords : undefined,
          profitChartData: "profitChartData" in view ? view.profitChartData : undefined,
        };
        const next = [...prev, newMessage];
        const newCanvasIndex = next.length - 1;
        window.setTimeout(() => {
          setIsCanvasLoading(true);
          setOpenCanvasIndex(newCanvasIndex);
          window.setTimeout(() => setIsCanvasLoading(false), 2000);
        }, 0);
        return next;
      });
      setIsWaitingForResponse(false);
    }, 3000);
  };

  const openCanvasForMessage = (messageIndex: number, canvasTitle?: string) => {
    setIsCanvasExpanded(false);
    setIsCanvasLoading(true);
    const isGettingStartedMessage = canvasTitle === GETTING_STARTED_CANVAS_TITLE;
    setOpenCanvasIndex(isGettingStartedMessage ? "getting-started" : messageIndex);
    window.setTimeout(() => setIsCanvasLoading(false), 2000);
  };

  return {
    openCanvasIndex,
    setOpenCanvasIndex,
    isCanvasExpanded,
    setIsCanvasExpanded,
    isCanvasLoading,
    question,
    setQuestion,
    messages,
    pagerPage,
    setPagerPage,
    isWaitingForResponse,
    loadingPhase,
    isMobile,
    chatPosition,
    setChatPosition,
    latestOpenBtnRef,
    chatScrollRef,
    chatScrolled,
    canvasOpen,
    isFullScreen,
    welcomeSuggestions,
    featuredWorkflowPrompts,
    gettingStartedPrompts,
    handleChatScroll,
    clearChat,
    openGettingStarted,
    closeChatSidebar,
    handleSend,
    openCanvasForMessage,
  };
}
