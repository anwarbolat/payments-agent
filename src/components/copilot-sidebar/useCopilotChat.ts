import { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import {
  GETTING_STARTED_CANVAS_TITLE,
  APPROVE_VAT_SUBMISSION_LABEL,
  COPILOT_CANVAS_ENABLED,
  COPILOT_TEXTAREA_ID,
  REMINDER_INVOICE_IDS,
  SEND_INVOICE_REMINDERS_LABEL,
  CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
  type CopilotLoadingKind,
} from "./constants";
import { WELCOME_PROMPT_OPTIONS } from "./mockData";
import {
  FEATURED_WORKFLOW_PROMPTS,
  applyDiscountToInvoiceDocument,
  buildInvoiceDiscountAssistantReply,
  findWorkflowForMessage,
  getWorkflowStepIndex,
  getWorkflowById,
  parseInvoiceDiscount,
  parseMoneyGBP,
  resolveWorkflowStep,
  startWorkflow,
  workflowHasMoreSteps,
} from "./workflows";
import { QUICK_PICK_SCENARIO_IDS } from "./CopilotQuickPickOverlay";
import { pickRandom, focusCopilotTextarea, scrollChatLogToMessageTopAfterLayout } from "./utils";
import { getStreamDelayMs, toStreamWords } from "./StreamingText";
import {
  requestCloseDailyBriefing,
  requestOpenDailyBriefing,
} from "../../utils/openDailyBriefing";
import {
  buildTransactionHelpReply,
  isTransactionHelpPrompt,
} from "../../data/copilotTransactionHelpPrompts";
import {
  ACCOUNT_DETAILS_COPILOT_SOURCES,
  ACCOUNT_DETAILS_HELP,
  isAccountDetailsHelpPrompt,
  isReviewDraftTransactionsHelpPrompt,
  REVIEW_DRAFT_TRANSACTIONS_COPILOT_SOURCES,
  REVIEW_DRAFT_TRANSACTIONS_HELP,
} from "../../data/helpSupportData";
import { buildSupportHandoffMessage } from "../../data/copilotSupportHandoff";
import {
  isLiveSupportRequest,
  isCallHelpRequest,
  LIVE_SUPPORT_CALLBACK_CANCEL,
  LIVE_SUPPORT_CALLBACK_INSTEAD_REQUEST,
  LIVE_SUPPORT_CALLBACK_CONFIRMED,
  LIVE_SUPPORT_CALLBACK_DECLINED,
  LIVE_SUPPORT_CALLBACK_DETAILS_PROMPT,
  LIVE_SUPPORT_CALLBACK_NAME_PROMPT,
  LIVE_SUPPORT_CALLBACK_NO,
  LIVE_SUPPORT_CALLBACK_OFFER,
  LIVE_SUPPORT_CALLBACK_REQUEST,
  LIVE_SUPPORT_CALLBACK_YES,
  LIVE_SUPPORT_CALL_HELP_RESPONSE,
  LIVE_SUPPORT_CHAT_EXPERT_REQUEST,
  LIVE_SUPPORT_OFFER,
  LIVE_SUPPORT_START_CHAT_REQUEST,
} from "../../data/copilotLiveSupport";
import { formatTodayTime } from "../../utils/mockDates";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { PAYMENT_REMINDER_SEND_PROMPT, isPaymentReviewPrompt } from "../../data/paymentReminders";
import {
  buildCreateCustomerAssistantContent,
  formatNewCustomerDisplayName,
  NEW_CUSTOMER_DRAFT_LOCATION_STATE_KEY,
  newCustomerDraftHasEnteredData,
  parseCreateCustomerPrompt,
  type NewCustomerDraft,
} from "../../data/newCustomerFormData";
import {
  buildCreateInvoiceAssistantContent,
  buildDuplicateInvoiceAssistantContent,
  NEW_INVOICE_DRAFT_LOCATION_STATE_KEY,
  newInvoiceDraftHasEnteredData,
  parseCreateInvoicePrompt,
  parseDuplicateLastInvoicePrompt,
  type NewInvoiceDraft,
} from "../../data/newInvoiceFormData";
import {
  buildUnsavedCustomerLeaveOptions,
  parseOpenAreaPrompt,
  UNSAVED_CUSTOMER_LEAVE_DISCARD_OPTION_ID,
  UNSAVED_CUSTOMER_LEAVE_QUICK_PICK_ID,
  UNSAVED_CUSTOMER_LEAVE_STAY_OPTION_ID,
  type CopilotOpenArea,
} from "../../data/copilotNavigationPrompts";
import {
  allowNextUnsavedFormNavigation,
  getActiveUnsavedForm,
  isSameFormPath,
  setActiveUnsavedForm,
  UNSAVED_FORM_RESOLVED_EVENT,
  type ActiveUnsavedForm,
} from "../../components/unsaved-form/useUnsavedFormLeaveGuard";
import {
  buildNextQuarterlyReturnDueContent,
  getNextQuarterlyReturnNavigationLink,
  isNextQuarterlyReturnDuePrompt,
} from "../../data/copilotMtdItPrompts";
import { getNextMtdItQuarterlyReturn } from "../../data/mtdItQuartersData";
import { requestCopilotPageOpen } from "../../utils/copilotPageNavigation";
import {
  publishCopilotCustomerDraft,
  publishCopilotInvoiceDraft,
} from "../../utils/copilotFormDraftEvents";
import type { ActiveWorkflowState, CopilotChatScenario, CopilotComposerPill, CopilotMessage, CopilotQuickPickConfig, CopilotSendOptions, OpenCanvasIndex } from "./types";
import {
  applyEmailDraftEdits,
  buildInvoiceEmailDraft,
  findLatestInvoiceDocument,
} from "./invoiceEmailDraft";
import {
  formatBankAmount,
  getPendingBankTransactions,
  getPostedBankTransactions,
} from "../../data/bankAccountsData";
import {
  CREATE_TRANSACTION_FOR_DIFFERENCE_LABEL,
  FIND_MATCHES_LABEL,
  SPLIT_TRANSACTION_LABEL,
  SUGGEST_A_LEDGER_ACCOUNT_LABEL,
  SUGGEST_CATEGORY_OPTION_LABEL,
  buildCopilotMatchContextItems,
  buildCreateDifferenceTransactionAssistantMessage,
  buildFindMatchesAssistantMessage,
  buildMatchConfirmationAssistantMessage,
  buildSplitTransactionAssistantMessage,
  buildSuggestCategoryAssistantMessage,
  calculateCopilotMatchTotals,
  resolveAskCopilotCanvasMessageIndex,
  resolveAskCopilotSourceTransaction,
} from "../../data/bankTransactionAskCopilot";
import {
  DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  DEFAULT_INVOICE_TEMPLATE_LAYOUT,
} from "../../data/invoiceTemplateThemes";
import {
  buildWelcomeBankConnectedMessage,
  buildWelcomeBankConnectionCancelledMessage,
  buildWelcomeBankImportedMessage,
  buildWelcomeBankImportingMessage,
  buildWelcomeCompanyConfirmationMessage,
  buildWelcomeOnboardingFollowUp,
  hasWelcomeInvoiceStyleFlow,
  WELCOME_ONBOARDING_RESPONSE_PRESET,
} from "./welcomeOnboardingChat";
import {
  COPILOT_LOADING_PHASE_1_MS,
  COPILOT_LOADING_PHASE_2_MS,
  COPILOT_NAVIGATE_WAIT_MS,
  COPILOT_RESPONSE_WAIT_MS,
  scaleCopilotLoadingMs,
} from "../../utils/copilotLoadingWait";
import { useHelpInCopilotVariant } from "../../hooks/useHelpInCopilotVariant";

/** PROTOTYPE: simulated canvas fetch — keep in sync across open paths */
const CANVAS_LOADING_MS = 2000;
/** PROTOTYPE: simulated wait while a Customer Support Agent joins the chat. */
const SUPPORT_HANDOFF_LOADING_MS = 1600;
/** PROTOTYPE: paced bank connect → import success sequence after the faux Barclays window. */
const BANK_CONNECTED_TO_IMPORTING_MS = 1100;
const BANK_IMPORTING_TO_IMPORTED_MS = 1800;
/** PROTOTYPE: let waiting copy + card be read before the faux Barclays window opens. */
const BANK_WAITING_BEFORE_POPOVER_MS = 1800;
const BANK_TRANSACTION_COMPOSER_PILL_PREFIX = "bank-transaction-context:";

export type BankTransactionComposerContext = {
  id: string;
  label: string;
};

export type CopilotWorkflowStepResolvedEvent = {
  workflowId: ActiveWorkflowState["workflowId"];
  workflowStepId: string;
  resolvedWorkflowStepId: string | null;
  userText: string;
};

function enrichAssistantPayload(
  messages: CopilotMessage[],
  payload: Omit<CopilotMessage, "role">
): Omit<CopilotMessage, "role"> {
  if (
    payload.workflowStepId === "email-invoice-draft" &&
    !payload.emailDraft
  ) {
    const invoice = findLatestInvoiceDocument(messages);
    if (invoice) {
      return {
        ...payload,
        emailDraft: buildInvoiceEmailDraft(invoice),
      };
    }
  }

  return payload;
}

export function useCopilotChat(
  chatSidebarOpen: boolean,
  chatScenario: CopilotChatScenario | null = null,
  onWorkflowStepResolved?: (event: CopilotWorkflowStepResolvedEvent) => void,
) {
  const helpInCopilotVariant = useHelpInCopilotVariant();
  const [openCanvasIndex, setOpenCanvasIndex] = useState<OpenCanvasIndex>(null);
  const [isCanvasExpanded, setIsCanvasExpanded] = useState(false);
  const [isCanvasLoading, setIsCanvasLoading] = useState(false);
  const [question, setQuestion] = useState("");
  const [composerAttachment, setComposerAttachment] = useState<File | null>(null);
  /** Context cards attached from product pages (e.g. Ask Copilot on a transaction). */
  const [attachedComposerPills, setAttachedComposerPills] = useState<CopilotComposerPill[]>([]);
  const [focusComposerRequest, setFocusComposerRequest] = useState(0);
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [activeWorkflow, setActiveWorkflow] = useState<ActiveWorkflowState | null>(null);
  const [pagerPage, setPagerPage] = useState(1);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState(0);
  const [loadingKind, setLoadingKind] = useState<CopilotLoadingKind>("reply");
  const [supportHandoffScrollRequest, setSupportHandoffScrollRequest] = useState(0);
  const [welcomeSuggestionsKey, setWelcomeSuggestionsKey] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [chatPosition, setChatPosition] = useState<"left" | "right">("left");
  const [chatColumnWidthPx, setChatColumnWidthPx] = useState(
    CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX
  );
  const isQuickPickScenario = Boolean(
    chatScenario?.id && QUICK_PICK_SCENARIO_IDS.has(chatScenario.id)
  );
  const [quickPickOpen, setQuickPickOpen] = useState(
    () => chatSidebarOpen && isQuickPickScenario
  );
  const [activeQuickPick, setActiveQuickPick] = useState<CopilotQuickPickConfig | null>(null);
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<Set<string>>(
    () => new Set()
  );
  const [selectedBankTransactionIds, setSelectedBankTransactionIds] = useState<Set<string>>(
    () => new Set()
  );
  const [selectedVatTreatment, setSelectedVatTreatment] = useState("");
  const [barclaysConnectOpen, setBarclaysConnectOpen] = useState(false);
  const [invoiceTemplateLayout, setInvoiceTemplateLayout] = useState(
    DEFAULT_INVOICE_TEMPLATE_LAYOUT,
  );
  const [invoiceTemplateAccentHex, setInvoiceTemplateAccentHex] = useState(
    DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  );
  const barclaysFlowTimersRef = useRef<number[]>([]);
  const supportHandoffTimeoutRef = useRef<number | null>(null);
  const previousHelpInCopilotVariantRef = useRef(helpInCopilotVariant);
  /** Bumped on undo so in-flight simulated replies are ignored. */
  const sendGenerationRef = useRef(0);
  const pendingOpenAreaRef = useRef<CopilotOpenArea | null>(null);
  /** Snapshot of the dirty form when the leave Quick Pick opens (registry may clear on discard). */
  const pendingUnsavedFormRef = useRef<ActiveUnsavedForm | null>(null);
  /** When create-customer is blocked by a dirty form, hold the new draft here. */
  const pendingCustomerDraftRef = useRef<NewCustomerDraft | null>(null);
  /** When create-invoice is blocked by a dirty form, hold the new draft here. */
  const pendingInvoiceDraftRef = useRef<{
    draft: NewInvoiceDraft;
    assistantContent?: string;
  } | null>(null);

  useEffect(() => {
    const clearPendingLeave = () => {
      pendingOpenAreaRef.current = null;
      pendingUnsavedFormRef.current = null;
      pendingCustomerDraftRef.current = null;
      pendingInvoiceDraftRef.current = null;
    };
    window.addEventListener(UNSAVED_FORM_RESOLVED_EVENT, clearPendingLeave);
    return () => window.removeEventListener(UNSAVED_FORM_RESOLVED_EVENT, clearPendingLeave);
  }, []);

  useEffect(() => {
    return () => {
      if (supportHandoffTimeoutRef.current != null) {
        window.clearTimeout(supportHandoffTimeoutRef.current);
      }
    };
  }, []);

  /**
   * Returns the dirty left-hand form when Copilot should not navigate away yet.
   * Same-page opens are allowed unless forceSamePage (e.g. create another customer).
   */
  const getBlockingUnsavedForm = (
    destinationPath: string,
    options?: { forceSamePage?: boolean },
  ) => {
    const unsaved = getActiveUnsavedForm();
    if (!unsaved) return null;
    if (!options?.forceSamePage && isSameFormPath(unsaved.formPath, destinationPath)) {
      return null;
    }
    return unsaved;
  };

  /** Show Stay / Discard Quick Pick before leaving a dirty form. */
  const promptUnsavedFormLeave = (
    unsaved: ActiveUnsavedForm,
    destination: CopilotOpenArea,
    content: string,
  ) => {
    pendingOpenAreaRef.current = destination;
    pendingUnsavedFormRef.current = unsaved;
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content,
      },
    ]);
    setActiveQuickPick({
      id: UNSAVED_CUSTOMER_LEAVE_QUICK_PICK_ID,
      prompt: `What should I do with ${unsaved.shortLabel || unsaved.label}?`,
      options: [...buildUnsavedCustomerLeaveOptions(destination.title)],
    });
    setQuickPickOpen(true);
    setIsWaitingForResponse(false);
  };

  const clearBarclaysFlowTimers = () => {
    barclaysFlowTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    barclaysFlowTimersRef.current = [];
  };

  const latestOpenBtnRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [chatScrolled, setChatScrolled] = useState(false);
  const prevWaitingRef = useRef(false);
  const prevChatSidebarOpenRef = useRef(false);
  const autoSentScenarioRef = useRef(false);
  const appliedSeededScenarioIdRef = useRef<string | null>(null);
  const openCanvasIndexRef = useRef(openCanvasIndex);
  openCanvasIndexRef.current = openCanvasIndex;
  const prevMessageCountRef = useRef(0);
  const prevChatScenarioIdRef = useRef<string | null>(null);
  const canvasWasClosedRef = useRef(true);
  const prevIsCanvasLoadingRef = useRef(isCanvasLoading);
  const canvasLoadingTimeoutRef = useRef<number | null>(null);
  const pendingWorkflowCanvasTransitionRef = useRef(false);

  const canvasOpen = openCanvasIndex !== null;
  const isFullScreen = isCanvasExpanded;

  const clearCanvasLoadingTimeout = () => {
    if (canvasLoadingTimeoutRef.current != null) {
      window.clearTimeout(canvasLoadingTimeoutRef.current);
      canvasLoadingTimeoutRef.current = null;
    }
  };

  /** Show the skeleton, then reveal content after CANVAS_LOADING_MS. Cancels any prior timer. */
  const beginCanvasLoading = () => {
    clearCanvasLoadingTimeout();
    setIsCanvasLoading(true);
    canvasLoadingTimeoutRef.current = window.setTimeout(() => {
      canvasLoadingTimeoutRef.current = null;
      setIsCanvasLoading(false);
    }, CANVAS_LOADING_MS);
  };

  const openCanvasWithLoading = (index: OpenCanvasIndex) => {
    // PROTOTYPE: canvases off — chat-only Copilot in this playground.
    if (!COPILOT_CANVAS_ENABLED) return;
    beginCanvasLoading();
    setOpenCanvasIndex(index);
  };

  /** Keep the current canvas covered until the next workflow canvas is ready. */
  const beginWorkflowCanvasTransition = () => {
    if (!COPILOT_CANVAS_ENABLED) return;
    clearCanvasLoadingTimeout();
    pendingWorkflowCanvasTransitionRef.current = true;
    setIsCanvasLoading(true);
  };

  const finishWorkflowCanvasTransition = (index: OpenCanvasIndex) => {
    if (!COPILOT_CANVAS_ENABLED) {
      if (pendingWorkflowCanvasTransitionRef.current) {
        clearCanvasLoadingTimeout();
        pendingWorkflowCanvasTransitionRef.current = false;
        setIsCanvasLoading(false);
      }
      return;
    }
    clearCanvasLoadingTimeout();
    pendingWorkflowCanvasTransitionRef.current = false;
    setOpenCanvasIndex(index);
    setIsCanvasLoading(false);
  };

  const cancelWorkflowCanvasTransition = () => {
    if (!pendingWorkflowCanvasTransitionRef.current) return;
    clearCanvasLoadingTimeout();
    pendingWorkflowCanvasTransitionRef.current = false;
    setIsCanvasLoading(false);
  };

  useEffect(() => {
    return () => clearCanvasLoadingTimeout();
  }, []);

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
      latestOpenBtnRef.current?.focus();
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
    if (chatSidebarOpen && isQuickPickScenario) {
      setQuickPickOpen(true);
      if (chatScenario?.starterQuestion) {
        setQuestion(chatScenario.starterQuestion);
      }
    }
  }, [chatSidebarOpen, chatScenario, isQuickPickScenario]);

  useLayoutEffect(() => {
    const scenarioId = chatScenario?.id ?? null;
    const scenarioChanged = scenarioId !== prevChatScenarioIdRef.current;
    prevChatScenarioIdRef.current = scenarioId;

    const countIncreased = messages.length > prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;

    if (messages.length === 0) {
      return;
    }

    // The message list positions the newest message at the top with a small
    // reading inset. Keep the scroll-state flag in sync without forcing the
    // viewport back to the bottom.
    if (scenarioChanged || countIncreased || isWaitingForResponse) {
      setChatScrolled(false);
    }
  }, [messages.length, isWaitingForResponse, chatScenario?.id]);

  useEffect(() => {
    if (typeof openCanvasIndex !== "number") {
      setSelectedInvoiceIds(new Set());
      return;
    }

    const canvasMessage = messages[openCanvasIndex];
    if (!canvasMessage?.invoices) {
      setSelectedInvoiceIds(new Set());
      return;
    }

    const validIds = new Set(canvasMessage.invoices.map((invoice) => invoice.id));
    setSelectedInvoiceIds((previous) => {
      const next = new Set([...previous].filter((id) => validIds.has(id)));
      return next.size === previous.size ? previous : next;
    });
  }, [openCanvasIndex, messages]);

  const bankTransactionContextOptions = useMemo<BankTransactionComposerContext[]>(() => {
    if (typeof openCanvasIndex !== "number") return [];
    const bankReview = messages[openCanvasIndex]?.bankReview;
    if (!bankReview) return [];

    if (bankReview.matchContextItems?.length) {
      return bankReview.matchContextItems.map((item) => ({
        id: item.id,
        label: `${item.reference} · ${formatBankAmount(item.outstandingGbp)} · ${item.date}`,
      }));
    }

    if (bankReview.matchCandidates?.length) {
      return bankReview.matchCandidates.map((transaction) => ({
        id: transaction.id,
        label: `${transaction.merchantName} · ${formatBankAmount(transaction.amount)} · ${transaction.date}`,
      }));
    }

    if (bankReview.usePostedTransactions) {
      return getPostedBankTransactions().map((transaction) => ({
        id: transaction.id,
        label: `${transaction.merchantName} · ${formatBankAmount(transaction.amount)} · ${transaction.date}`,
      }));
    }

    if (bankReview.usePendingTransactions) {
      return getPendingBankTransactions().map((transaction) => ({
        id: transaction.id,
        label: `${transaction.merchantName} · ${formatBankAmount(transaction.amount)} · ${transaction.date}`,
      }));
    }

    if (bankReview.reviewedTransactions) {
      return bankReview.reviewedTransactions.map((transaction) => ({
        id: transaction.id,
        label: `${transaction.merchantName} · ${formatBankAmount(transaction.amount)} · ${transaction.date}`,
      }));
    }

    return (bankReview.transactions ?? []).map((transaction) => ({
      id: transaction.id,
      label: `${transaction.description} · ${formatBankAmount(transaction.amountValue)} · ${transaction.date}`,
    }));
  }, [messages, openCanvasIndex]);

  const selectedBankTransactionContexts = useMemo(
    () => bankTransactionContextOptions.filter((transaction) =>
      selectedBankTransactionIds.has(transaction.id)),
    [bankTransactionContextOptions, selectedBankTransactionIds],
  );

  const toggleInvoiceSelection = (invoiceId: string, checked: boolean) => {
    setSelectedInvoiceIds((previous) => {
      const next = new Set(previous);
      if (checked) {
        next.add(invoiceId);
      } else {
        next.delete(invoiceId);
      }
      return next;
    });
  };

  const toggleAllInvoiceSelection = (invoiceIds: string[], checked: boolean) => {
    setSelectedInvoiceIds(checked ? new Set(invoiceIds) : new Set());
  };

  const toggleBankTransactionSelection = (transactionId: string, checked: boolean) => {
    setSelectedBankTransactionIds((previous) => {
      const next = new Set(previous);
      if (checked) next.add(transactionId);
      else next.delete(transactionId);
      return next;
    });
  };

  const toggleVisibleBankTransactionSelection = (
    transactionIds: string[],
    checked: boolean,
  ) => {
    setSelectedBankTransactionIds((previous) => {
      const next = new Set(previous);
      transactionIds.forEach((transactionId) => {
        if (checked) next.add(transactionId);
        else next.delete(transactionId);
      });
      return next;
    });
  };

  const removeSelectedInvoice = (invoiceId: string) => {
    setSelectedInvoiceIds((previous) => {
      if (!previous.has(invoiceId)) {
        return previous;
      }
      const next = new Set(previous);
      next.delete(invoiceId);
      return next;
    });
  };

  const handleComposerFileSelect = (file: File) => {
    setComposerAttachment(file);
  };

  const addComposerContextPill = (pill: CopilotComposerPill) => {
    setAttachedComposerPills((previous) => {
      if (previous.some((existing) => existing.id === pill.id)) {
        return previous;
      }
      return [...previous, pill];
    });
    setFocusComposerRequest((n) => n + 1);
  };

  const removeComposerPill = (pillId: string) => {
    if (pillId === "composer-attachment") {
      setComposerAttachment(null);
      return;
    }
    if (pillId.startsWith(BANK_TRANSACTION_COMPOSER_PILL_PREFIX)) {
      const transactionId = pillId.slice(BANK_TRANSACTION_COMPOSER_PILL_PREFIX.length);
      setSelectedBankTransactionIds((previous) => {
        const next = new Set(previous);
        next.delete(transactionId);
        return next;
      });
      return;
    }
    if (attachedComposerPills.some((pill) => pill.id === pillId)) {
      setAttachedComposerPills((previous) => previous.filter((pill) => pill.id !== pillId));
      return;
    }
    removeSelectedInvoice(pillId);
  };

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
        4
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

  useEffect(() => () => clearBarclaysFlowTimers(), []);

  const clearChat = () => {
    clearCanvasLoadingTimeout();
    clearBarclaysFlowTimers();
    if (supportHandoffTimeoutRef.current != null) {
      window.clearTimeout(supportHandoffTimeoutRef.current);
      supportHandoffTimeoutRef.current = null;
    }
    sendGenerationRef.current += 1;
    pendingWorkflowCanvasTransitionRef.current = false;
    setMessages([]);
    setQuestion("");
    setActiveWorkflow(null);
    setIsWaitingForResponse(false);
    setLoadingPhase(0);
    setLoadingKind("reply");
    setSupportHandoffScrollRequest((previous) => previous + 1);
    setOpenCanvasIndex(null);
    setIsCanvasExpanded(false);
    setIsCanvasLoading(false);
    setSelectedInvoiceIds(new Set());
    setSelectedBankTransactionIds(new Set());
    setSelectedVatTreatment("");
    setComposerAttachment(null);
    setAttachedComposerPills([]);
    setWelcomeSuggestionsKey((k) => k + 1);
    setQuickPickOpen(false);
    setActiveQuickPick(null);
    setBarclaysConnectOpen(false);
    setInvoiceTemplateLayout(DEFAULT_INVOICE_TEMPLATE_LAYOUT);
    setInvoiceTemplateAccentHex(DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX);
    autoSentScenarioRef.current = false;
    appliedSeededScenarioIdRef.current = null;
    prevMessageCountRef.current = 0;
    prevChatScenarioIdRef.current = null;
  };

  useLayoutEffect(() => {
    const previousVariant = previousHelpInCopilotVariantRef.current;
    previousHelpInCopilotVariantRef.current = helpInCopilotVariant;

    if (previousVariant !== helpInCopilotVariant) {
      clearChat();
    }
    // The UI Fork selector dispatches its storage update after changing a variant.
    // Clearing here gives every variant a fresh Copilot starting screen before paint.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [helpInCopilotVariant]);

  const openGettingStarted = () => {
    setIsCanvasExpanded(false);
    openCanvasWithLoading("getting-started");
  };

  const closeChatSidebar = () => {
    clearCanvasLoadingTimeout();
    clearBarclaysFlowTimers();
    sendGenerationRef.current += 1;
    pendingWorkflowCanvasTransitionRef.current = false;
    setBarclaysConnectOpen(false);
    setOpenCanvasIndex(null);
    setIsCanvasExpanded(false);
    setIsCanvasLoading(false);
  };

  /**
   * PROTOTYPE: remove the latest user turn and any assistant follow-up so
   * designers can step back through onboarding options.
   */
  const undoLastUserTurn = () => {
    sendGenerationRef.current += 1;
    clearBarclaysFlowTimers();
    clearCanvasLoadingTimeout();
    setBarclaysConnectOpen(false);
    setIsWaitingForResponse(false);
    setLoadingPhase(0);
    setLoadingKind("reply");
    setIsCanvasLoading(false);

    setMessages((previous) => {
      let lastUserIndex = -1;
      for (let index = previous.length - 1; index >= 0; index -= 1) {
        if (previous[index].role === "user") {
          lastUserIndex = index;
          break;
        }
      }
      if (lastUserIndex < 0) {
        return previous;
      }

      const next = previous.slice(0, lastUserIndex);

      setOpenCanvasIndex((canvasIndex) => {
        if (canvasIndex === "getting-started") {
          const stillHasGettingStarted = next.some(
            (message) => message.canvasTitle === GETTING_STARTED_CANVAS_TITLE,
          );
          return stillHasGettingStarted ? "getting-started" : null;
        }

        if (typeof canvasIndex !== "number") {
          return canvasIndex;
        }

        if (canvasIndex < lastUserIndex) {
          return canvasIndex;
        }

        for (let index = next.length - 1; index >= 0; index -= 1) {
          const message = next[index];
          if (
            message.invoiceTemplatePreview ||
            message.invoiceDocument ||
            message.invoices ||
            message.profitChartData ||
            message.vatReturn ||
            message.outstandingVatActions ||
            message.schemeComparison ||
            message.businessHealth ||
            message.bankReview
          ) {
            return index;
          }
        }

        return null;
      });

      return next;
    });
  };

  /** Open New customer with a Copilot draft and register dirty state when fields are filled. */
  const applyCreateCustomerDraft = (customerDraft: NewCustomerDraft) => {
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: buildCreateCustomerAssistantContent(customerDraft),
        customerDraft,
      },
    ]);
    allowNextUnsavedFormNavigation();
    requestCopilotPageOpen(PRODUCT_SHELL_ROUTES.customersNew, {
      state: { [NEW_CUSTOMER_DRAFT_LOCATION_STATE_KEY]: customerDraft },
    });
    publishCopilotCustomerDraft(customerDraft);
    if (newCustomerDraftHasEnteredData(customerDraft)) {
      const name = formatNewCustomerDisplayName(customerDraft);
      setActiveUnsavedForm({
        label: name,
        shortLabel: customerDraft.firstName.trim() || name,
        formPath: PRODUCT_SHELL_ROUTES.customersNew,
      });
    }
  };

  /** Open New invoice with a Copilot draft and register dirty state when fields are filled. */
  const applyCreateInvoiceDraft = (invoiceDraft: NewInvoiceDraft, assistantContent?: string) => {
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: assistantContent ?? buildCreateInvoiceAssistantContent(invoiceDraft),
        invoiceDraft,
      },
    ]);
    allowNextUnsavedFormNavigation();
    requestCopilotPageOpen(PRODUCT_SHELL_ROUTES.invoicesNew, {
      state: { [NEW_INVOICE_DRAFT_LOCATION_STATE_KEY]: invoiceDraft },
    });
    publishCopilotInvoiceDraft(invoiceDraft);
    if (newInvoiceDraftHasEnteredData(invoiceDraft)) {
      const label = invoiceDraft.customerName.trim() || "This invoice";
      setActiveUnsavedForm({
        label,
        shortLabel: label,
        formPath: PRODUCT_SHELL_ROUTES.invoicesNew,
      });
    }
  };

  const handleSend = (messageOverride?: string, sendOptions?: CopilotSendOptions) => {
    const fromSuggestion = typeof messageOverride === "string";
    const text = fromSuggestion ? messageOverride : question;
    const trimmed = text.trim();
    const selectedIds = [...selectedInvoiceIds];
    const selectedMatchRecordIds = [...selectedBankTransactionIds];
    const selectedTransactionLabels = selectedBankTransactionContexts.map(
      (transaction) => transaction.label,
    );
    const attachment = composerAttachment;
    const referenceAttachments =
      attachedComposerPills.length > 0
        ? attachedComposerPills.map((pill) => ({
            label: pill.label,
            subtitle: pill.subtitle ?? "Transaction",
            path: PRODUCT_SHELL_ROUTES.bankTransactions + "?status=completed",
            transactionId: pill.id.startsWith("page-transaction:")
              ? pill.id.slice("page-transaction:".length)
              : undefined,
          }))
        : undefined;

    if (
      !trimmed
      && selectedIds.length === 0
      && selectedTransactionLabels.length === 0
      && !attachment
      && !referenceAttachments?.length
    ) return;

    const transactionContext = selectedTransactionLabels.length > 0
      ? `Context: ${selectedTransactionLabels.join(", ")}`
      : "";

    const content =
      trimmed
        ? transactionContext
          ? `${trimmed}\n\n${transactionContext}`
          : trimmed
        :
      (attachment
        ? `Review the attached file: ${attachment.name}`
        : referenceAttachments?.length
        ? ""
        : selectedTransactionLabels.length > 0
        ? `Match to: ${selectedTransactionLabels.join(", ")}`
        : selectedIds.length === REMINDER_INVOICE_IDS.length &&
          REMINDER_INVOICE_IDS.every((id) => selectedIds.includes(id))
        ? SEND_INVOICE_REMINDERS_LABEL
        : selectedIds.length === 1
        ? `Chase invoice ${selectedIds[0]}`
        : `Chase invoices ${selectedIds.join(", ")}`);

    if (trimmed === LIVE_SUPPORT_START_CHAT_REQUEST) {
      setQuestion("");
      setComposerAttachment(null);
      setAttachedComposerPills([]);
      setSelectedBankTransactionIds(new Set());
      startVariantLiveSupport();
      return;
    }

    if (isCallHelpRequest(trimmed) && trimmed !== LIVE_SUPPORT_CALLBACK_REQUEST) {
      if (helpInCopilotVariant === "v1" || helpInCopilotVariant === "v2") {
        window.dispatchEvent(
          new CustomEvent("sage:open-help-support", {
            detail: { view: "chat", connectToAgent: false, callHelp: true },
          }),
        );
        return;
      }
    }

    if (
      trimmed === LIVE_SUPPORT_CALLBACK_REQUEST &&
      (helpInCopilotVariant === "v1" || helpInCopilotVariant === "v2")
    ) {
      setQuestion("");
      setComposerAttachment(null);
      setAttachedComposerPills([]);
      setSelectedBankTransactionIds(new Set());
      window.dispatchEvent(
        new CustomEvent("sage:open-help-support", {
          detail: { view: "chat", connectToAgent: false, callback: true },
        }),
      );
      return;
    }

    const normalizedSend = content.trim().toLowerCase();
    const isVatReturnApprove =
      fromSuggestion &&
      activeWorkflow?.workflowId === "review-vat-return" &&
      (normalizedSend === APPROVE_VAT_SUBMISSION_LABEL.toLowerCase() ||
        normalizedSend === "approve submission");

    if (isVatReturnApprove) {
      setMessages((previous) => [
        ...previous.filter((message) => message.workflowStepId !== "request-vat-approval"),
        {
          role: "user",
          content: "Approved — I'm happy with these figures.",
          workflowId: "review-vat-return",
          workflowStepId: "vat-return-client-approved",
        },
      ]);
      setQuestion("");
      setComposerAttachment(null);
      setAttachedComposerPills([]);
      setSelectedBankTransactionIds(new Set());
      setActiveWorkflow((current) =>
        current?.workflowId === "review-vat-return"
          ? { ...current, stepIndex: 1 }
          : current,
      );
      return;
    }

    const shouldCoverBankReviewCanvas =
      fromSuggestion
      && activeWorkflow?.workflowId === "bank-transactions-review"
      && typeof openCanvasIndexRef.current === "number";

    if (shouldCoverBankReviewCanvas) {
      beginWorkflowCanvasTransition();
    }

    setMessages((prev) => {
      const withDraft =
        sendOptions?.emailDraft != null
          ? applyEmailDraftEdits(prev, sendOptions.emailDraft)
          : prev;

      if (sendOptions?.skipUserMessage) {
        return withDraft;
      }

      if (sendOptions?.asParticipant) {
        return [
          ...withDraft,
          {
            role: "participant" as const,
            speaker: sendOptions.asParticipant,
            content,
          },
        ];
      }

      return [
        ...withDraft,
        {
          role: "user" as const,
          content,
          ...(referenceAttachments?.length ? { referenceAttachments } : {}),
          ...(attachment ? { attachmentNames: [attachment.name] } : {}),
        },
      ];
    });
    setQuestion("");
    setComposerAttachment(null);
    setAttachedComposerPills([]);
    setSelectedBankTransactionIds(new Set());
    if (!sendOptions?.asParticipant) {
      scrollChatLogToMessageTopAfterLayout(() => chatScrollRef.current, messages.length, 16);
    }

    const normalisedPaymentPrompt = content.trim().replace(/[.\s]+$/, "").toLowerCase();
    const paymentAction = isPaymentReviewPrompt(content)
      ? "review"
      : normalisedPaymentPrompt === PAYMENT_REMINDER_SEND_PROMPT.toLowerCase()
        && messages.some((message) => message.paymentReminderReview)
        ? "send"
        : null;

    setIsWaitingForResponse(true);
    setLoadingPhase(0);
    // Open / Go to uses a single “Taking you there…” wait — no analysing→preparing cycle.
    const isNavigateWait = Boolean(parseOpenAreaPrompt(content));
    setLoadingKind(isNavigateWait ? "navigate" : "reply");
    const sendGeneration = ++sendGenerationRef.current;
    // PROTOTYPE: Settings can stretch wait (1× / 2× / 3×) to study loading UI.
    const phase1Ms = scaleCopilotLoadingMs(COPILOT_LOADING_PHASE_1_MS);
    const phase2Ms = scaleCopilotLoadingMs(COPILOT_LOADING_PHASE_2_MS);
    // Navigate waits are one step — ⅓ the three-phase reply duration (still respects Settings 1×/2×/3×).
    const responseWaitMs = scaleCopilotLoadingMs(
      isNavigateWait ? COPILOT_NAVIGATE_WAIT_MS : COPILOT_RESPONSE_WAIT_MS,
    );
    if (!isNavigateWait) {
      window.setTimeout(() => {
        if (sendGeneration !== sendGenerationRef.current) return;
        setLoadingPhase(1);
      }, phase1Ms);
      window.setTimeout(() => {
        if (sendGeneration !== sendGenerationRef.current) return;
        setLoadingPhase(2);
      }, phase2Ms);
    }

    if (paymentAction) {
      // PROTOTYPE: use the same staged Copilot wait as other workflows before showing fabricated results.
      setActiveWorkflow(null);
      window.setTimeout(() => {
        if (sendGeneration !== sendGenerationRef.current) return;
        setMessages((previous) => [...previous, paymentAction === "review"
          ? { role: "assistant", content: "", paymentReminderReview: true }
          : { role: "assistant", content: "", paymentReminderResult: true },
        ]);
        setIsWaitingForResponse(false);
      }, responseWaitMs);
      return;
    }

    const askBankTransactionActionLabels = new Set([
      FIND_MATCHES_LABEL,
      SPLIT_TRANSACTION_LABEL,
      SUGGEST_CATEGORY_OPTION_LABEL,
      SUGGEST_A_LEDGER_ACCOUNT_LABEL,
    ]);

    if (fromSuggestion && trimmed === CREATE_TRANSACTION_FOR_DIFFERENCE_LABEL) {
      const differenceMessageIndex = messages.reduce<number>(
        (lastIndex, message, index) =>
          message.workflowStepId === "bank-review-match-difference"
          || message.workflowStepId === "bank-review-match-over"
            ? index
            : lastIndex,
        -1,
      );
      const differenceMessage = differenceMessageIndex >= 0
        ? messages[differenceMessageIndex]
        : undefined;
      const sourceTransaction = differenceMessage?.bankReview?.focus?.transaction
        ?? (differenceMessageIndex >= 0
          ? resolveAskCopilotSourceTransaction(messages, differenceMessageIndex)
          : undefined);
      const selectedMatches = differenceMessage?.bankReview?.matchContextItems ?? [];
      const usesLedgerAccounts = differenceMessage?.bankReview?.usesLedgerAccounts ?? false;

      if (sourceTransaction && selectedMatches.length > 0) {
        const { differenceGbp } = calculateCopilotMatchTotals(sourceTransaction, selectedMatches);

        beginWorkflowCanvasTransition();

        window.setTimeout(() => {
          if (sendGeneration !== sendGenerationRef.current) return;

          setMessages((previous) => {
            const nextMessages: CopilotMessage[] = [
              ...previous,
              {
                role: "assistant",
                ...buildCreateDifferenceTransactionAssistantMessage(
                  sourceTransaction,
                  differenceGbp,
                  { usesLedgerAccounts },
                ),
              },
            ];
            const newCanvasIndex = nextMessages.length - 1;
            window.setTimeout(() => {
              if (sendGeneration !== sendGenerationRef.current) return;
              finishWorkflowCanvasTransition(newCanvasIndex);
            }, 0);
            return nextMessages;
          });
          setActiveWorkflow(null);
          setSelectedBankTransactionIds(new Set());
          setIsWaitingForResponse(false);
        }, responseWaitMs);
        return;
      }
    }

    if (fromSuggestion && askBankTransactionActionLabels.has(trimmed)) {
      const canvasMessageIndex = resolveAskCopilotCanvasMessageIndex(
        messages,
        typeof openCanvasIndexRef.current === "number" ? openCanvasIndexRef.current : null,
      );
      const canvasMessage = canvasMessageIndex >= 0 ? messages[canvasMessageIndex] : undefined;
      const sourceTransaction = canvasMessageIndex >= 0
        ? resolveAskCopilotSourceTransaction(messages, canvasMessageIndex)
        : undefined;
      const usesLedgerAccounts = canvasMessage?.bankReview?.usesLedgerAccounts ?? false;

      if (sourceTransaction) {
        beginWorkflowCanvasTransition();

        if (trimmed === FIND_MATCHES_LABEL) {
          const matches = buildCopilotMatchContextItems(sourceTransaction);

          window.setTimeout(() => {
            if (sendGeneration !== sendGenerationRef.current) return;

            setMessages((previous) => {
              const nextMessages: CopilotMessage[] = [
                ...previous,
                {
                  role: "assistant",
                  ...buildFindMatchesAssistantMessage(sourceTransaction, matches, {
                    usesLedgerAccounts,
                  }),
                },
              ];
              const newCanvasIndex = nextMessages.length - 1;
              window.setTimeout(() => {
                if (sendGeneration !== sendGenerationRef.current) return;
                finishWorkflowCanvasTransition(newCanvasIndex);
              }, 0);
              return nextMessages;
            });
            setActiveWorkflow(null);
            setSelectedBankTransactionIds(new Set());
            setIsWaitingForResponse(false);
          }, responseWaitMs);
          return;
        }

        const assistantPayload =
          trimmed === SPLIT_TRANSACTION_LABEL
            ? buildSplitTransactionAssistantMessage(sourceTransaction, usesLedgerAccounts)
            : buildSuggestCategoryAssistantMessage(sourceTransaction, usesLedgerAccounts);

        window.setTimeout(() => {
          if (sendGeneration !== sendGenerationRef.current) return;

          setMessages((previous) => {
            const nextMessages: CopilotMessage[] = [
              ...previous,
              { role: "assistant", ...assistantPayload },
            ];
            const newCanvasIndex = nextMessages.length - 1;
            window.setTimeout(() => {
              if (sendGeneration !== sendGenerationRef.current) return;
              finishWorkflowCanvasTransition(newCanvasIndex);
            }, 0);
            return nextMessages;
          });
          setActiveWorkflow(null);
          setSelectedBankTransactionIds(new Set());
          setIsWaitingForResponse(false);
        }, responseWaitMs);
        return;
      }
    }

    const canvasMessageIndexForMatch = typeof openCanvasIndexRef.current === "number"
      ? openCanvasIndexRef.current
      : null;
    const matchCanvasMessage = canvasMessageIndexForMatch != null
      ? messages[canvasMessageIndexForMatch]
      : undefined;
    const isFindMatchesCanvas =
      matchCanvasMessage?.workflowStepId === "bank-review-find-matches";
    const matchSourceTransaction = canvasMessageIndexForMatch != null && isFindMatchesCanvas
      ? resolveAskCopilotSourceTransaction(messages, canvasMessageIndexForMatch)
      : undefined;
    const matchContextItems = matchCanvasMessage?.bankReview?.matchContextItems ?? [];
    const selectedMatchRecords = matchContextItems.filter((item) =>
      selectedMatchRecordIds.includes(item.id));
    const matchUsesLedgerAccounts = matchCanvasMessage?.bankReview?.usesLedgerAccounts ?? false;

    if (
      isFindMatchesCanvas
      && matchSourceTransaction
      && selectedMatchRecords.length > 0
    ) {
      const matchTotals = calculateCopilotMatchTotals(
        matchSourceTransaction,
        selectedMatchRecords,
      );
      const isOverMatch = matchTotals.differenceGbp < -0.005;

      if (!isOverMatch) {
        beginWorkflowCanvasTransition();
      }

      window.setTimeout(() => {
        if (sendGeneration !== sendGenerationRef.current) return;

        setMessages((previous) => {
          const assistantPayload = buildMatchConfirmationAssistantMessage(
            matchSourceTransaction,
            selectedMatchRecords,
            { usesLedgerAccounts: matchUsesLedgerAccounts },
          );
          const nextMessages: CopilotMessage[] = [
            ...previous,
            { role: "assistant", ...assistantPayload },
          ];
          const newCanvasIndex = nextMessages.length - 1;
          window.setTimeout(() => {
            if (sendGeneration !== sendGenerationRef.current) return;
            if (isOverMatch) {
              cancelWorkflowCanvasTransition();
              setOpenCanvasIndex(null);
              setIsCanvasLoading(false);
            } else {
              finishWorkflowCanvasTransition(newCanvasIndex);
            }
          }, 0);
          return nextMessages;
        });
        setActiveWorkflow(null);
        setSelectedBankTransactionIds(new Set());
        setIsWaitingForResponse(false);
      }, responseWaitMs);
      return;
    }

    if (content === "Learn more about Sage Copilot") {
      window.setTimeout(() => {
        if (sendGeneration !== sendGenerationRef.current) return;
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Here’s how Sage Copilot can help you manage your finances.",
            cardTitle: GETTING_STARTED_CANVAS_TITLE,
            cardTimestamp: formatTodayTime(16, 52),
            canvasTitle: GETTING_STARTED_CANVAS_TITLE,
          },
        ]);
        setIsWaitingForResponse(false);
        window.setTimeout(() => {
          if (sendGeneration !== sendGenerationRef.current) return;
          openCanvasWithLoading("getting-started");
        }, 0);
      }, responseWaitMs);
      return;
    }

    if (chatScenario?.responsePreset === WELCOME_ONBOARDING_RESPONSE_PRESET) {
      const hasInvoiceStyleFlow = hasWelcomeInvoiceStyleFlow(messages);
      const hasCompanyConfirmation = messages.some(
        (message) => message.companiesHouseProfile != null,
      );
      const onboardingResponse =
        hasInvoiceStyleFlow || hasCompanyConfirmation
          ? buildWelcomeOnboardingFollowUp(content, messages)
          : buildWelcomeCompanyConfirmationMessage();

      if (onboardingResponse) {
        const isBankWaiting =
          onboardingResponse.workflowStepId === "onboarding-bank-waiting";
        const opensInvoiceTemplateCanvas =
          Boolean(onboardingResponse.invoiceTemplatePreview) &&
          Boolean(onboardingResponse.canvasTitle);
        window.setTimeout(() => {
          if (sendGeneration !== sendGenerationRef.current) return;
          setMessages((previous) => {
            const next = [...previous, onboardingResponse];
            if (opensInvoiceTemplateCanvas) {
              const newCanvasIndex = next.length - 1;
              window.setTimeout(() => {
                if (sendGeneration !== sendGenerationRef.current) return;
                openCanvasWithLoading(newCanvasIndex);
              }, 0);
            }
            return next;
          });
          setIsWaitingForResponse(false);
          if (isBankWaiting) {
            // Show waiting copy/card first, then open the faux Barclays window.
            const openTimer = window.setTimeout(() => {
              if (sendGeneration !== sendGenerationRef.current) return;
              setBarclaysConnectOpen(true);
            }, BANK_WAITING_BEFORE_POPOVER_MS);
            barclaysFlowTimersRef.current.push(openTimer);
          }
        }, isBankWaiting ? scaleCopilotLoadingMs(900) : responseWaitMs);
        return;
      }
    }

    const workflowAtSend = activeWorkflow;

    window.setTimeout(() => {
      if (sendGeneration !== sendGenerationRef.current) return;

      if (isLiveSupportRequest(content)) {
        setActiveWorkflow(null);
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: LIVE_SUPPORT_OFFER,
            workflowStepId: "live-support-offer",
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      if (
        isCallHelpRequest(content) &&
        content !== LIVE_SUPPORT_CALLBACK_REQUEST
      ) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: LIVE_SUPPORT_CALL_HELP_RESPONSE,
            workflowStepId: "live-support-call-help",
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      if (content === LIVE_SUPPORT_CHAT_EXPERT_REQUEST) {
        startVariantLiveSupport();
        return;
      }

      if (content === LIVE_SUPPORT_CALLBACK_INSTEAD_REQUEST) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: LIVE_SUPPORT_CALLBACK_OFFER,
            workflowStepId: "live-support-callback-offer",
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      const previousAssistantMessage = [...messages]
        .reverse()
        .find((message) => message.role === "assistant");

      if (content === LIVE_SUPPORT_CALLBACK_REQUEST) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: LIVE_SUPPORT_CALLBACK_OFFER,
            workflowStepId: "live-support-callback-offer",
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      if (
        content === LIVE_SUPPORT_CALLBACK_YES &&
        previousAssistantMessage?.workflowStepId === "live-support-callback-offer"
      ) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: LIVE_SUPPORT_CALLBACK_NAME_PROMPT,
            workflowStepId: "live-support-callback-name",
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      if (
        previousAssistantMessage?.workflowStepId === "live-support-callback-name"
      ) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: LIVE_SUPPORT_CALLBACK_DETAILS_PROMPT,
            workflowStepId: "live-support-callback-details",
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      if (
        content === LIVE_SUPPORT_CALLBACK_YES &&
        previousAssistantMessage?.workflowStepId === "live-support-callback-details"
      ) {
        setMessages((previous) => [
          ...previous,
          { role: "assistant", content: LIVE_SUPPORT_CALLBACK_CONFIRMED },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      if (
        content === LIVE_SUPPORT_CALLBACK_NO ||
        content === LIVE_SUPPORT_CALLBACK_CANCEL
      ) {
        setMessages((previous) => [
          ...previous,
          { role: "assistant", content: LIVE_SUPPORT_CALLBACK_DECLINED },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      // PROTOTYPE: create-invoice prompt opens New invoice + lists needed fields.
      // "Duplicate my last invoice for …" copies that customer's previous goods.
      // Runs before workflows so it is not captured by create-invoice-guided.
      const duplicateRequest = parseDuplicateLastInvoicePrompt(content);
      const invoiceDraft = duplicateRequest?.draft ?? parseCreateInvoicePrompt(content);
      const invoiceAssistantContent = duplicateRequest
        ? buildDuplicateInvoiceAssistantContent(duplicateRequest)
        : undefined;
      if (invoiceDraft) {
        const blockingForm = getBlockingUnsavedForm(PRODUCT_SHELL_ROUTES.invoicesNew, {
          forceSamePage: true,
        });
        if (blockingForm) {
          const destinationTitle =
            invoiceDraft.customerName.trim() || "New invoice";
          pendingCustomerDraftRef.current = null;
          pendingInvoiceDraftRef.current = {
            draft: invoiceDraft,
            assistantContent: invoiceAssistantContent,
          };
          promptUnsavedFormLeave(
            blockingForm,
            {
              title: destinationTitle,
              path: PRODUCT_SHELL_ROUTES.invoicesNew,
              aliases: [],
            },
            `${blockingForm.label} hasn't been saved yet. Choose what to do before I create ${destinationTitle}.`,
          );
          return;
        }

        applyCreateInvoiceDraft(invoiceDraft, invoiceAssistantContent);
        setIsWaitingForResponse(false);
        return;
      }

      if (isAccountDetailsHelpPrompt(content)) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: "",
            helpSummary: {
              title: ACCOUNT_DETAILS_HELP.overview,
              introduction: "",
              steps: [],
              sections: ACCOUNT_DETAILS_HELP.sections.map((section) => ({
                title: section.title,
                ...( "steps" in section ? { steps: [...section.steps] } : { points: [...section.points] }),
              })),
            },
            helpSources: ACCOUNT_DETAILS_COPILOT_SOURCES.map((source) => ({ ...source })),
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      if (isReviewDraftTransactionsHelpPrompt(content)) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: "",
            helpSummary: {
              title: REVIEW_DRAFT_TRANSACTIONS_HELP.title,
              introduction: "",
              steps: [...REVIEW_DRAFT_TRANSACTIONS_HELP.steps],
              sections: REVIEW_DRAFT_TRANSACTIONS_HELP.sections.map((section) => ({
                title: section.title,
                ...("steps" in section
                  ? { steps: [...section.steps] }
                  : { points: [...section.points] }),
              })),
            },
            helpSources: REVIEW_DRAFT_TRANSACTIONS_COPILOT_SOURCES.map((source) => ({
              ...source,
            })),
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      // PROTOTYPE: Help & Support reply for split / personal-use questions.
      // Tailored to the ask and any attached transaction card — revealed as one
      // progressive stream (soft clip reveal, overlapping sections).
      if (isTransactionHelpPrompt(content)) {
        const contextReference = referenceAttachments?.find(
          (reference) => reference.transactionId || reference.label,
        );
        const helpReply = buildTransactionHelpReply(content, contextReference);
        const helpResponseSummary = helpReply.helpSummary;
        const helpResponseSource = helpReply.helpSource;

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "",
            streaming: true,
            helpSummary: {
              title: "",
              introduction: "",
              steps: [],
            },
          },
        ]);
        setIsWaitingForResponse(false);

        // PROTOTYPE: simulated token stream — reveals the whole reply word by
        // word, in reading order, so it fills in line by line.
        const segments = [
          helpReply.content,
          helpResponseSummary.title,
          helpResponseSummary.introduction,
          ...helpResponseSummary.steps,
          helpResponseSummary.note ?? "",
        ].map(toStreamWords);
        const allWords = segments.flat();
        const totalWords = allWords.length;
        let revealedWords = 0;

        const partialText = (segmentIndex: number) => {
          let wordsBefore = 0;
          for (let index = 0; index < segmentIndex; index += 1) {
            wordsBefore += segments[index].length;
          }
          const visible = Math.max(0, Math.min(segments[segmentIndex].length, revealedWords - wordsBefore));
          return segments[segmentIndex].slice(0, visible).join("").trimEnd();
        };

        const streamHelpResponse = () => {
          if (sendGeneration !== sendGenerationRef.current) return;
          revealedWords = Math.min(revealedWords + 1, totalWords);
          const isComplete = revealedWords >= totalWords;
          const stepCount = helpResponseSummary.steps.length;
          const streamedSteps = helpResponseSummary.steps
            .map((_, index) => partialText(3 + index))
            .filter(Boolean);
          const streamedNote = partialText(3 + stepCount);

          setMessages((previous) => {
            const next = [...previous];
            const lastMessage = next[next.length - 1];
            if (lastMessage?.role === "assistant") {
              next[next.length - 1] = {
                ...lastMessage,
                content: partialText(0),
                streaming: !isComplete,
                helpSummary: {
                  title: partialText(1),
                  introduction: partialText(2),
                  steps: streamedSteps,
                  ...(streamedNote ? { note: streamedNote } : {}),
                },
                ...(isComplete ? { helpSource: helpResponseSource } : {}),
              };
            }
            return next;
          });
          if (!isComplete) {
            window.setTimeout(streamHelpResponse, getStreamDelayMs(allWords[revealedWords - 1]));
          }
        };
        streamHelpResponse();
        return;
      }

      const matchedWorkflow = findWorkflowForMessage(content);
      // Prefer continuing the open workflow when the message matches a follow-up.
      // If it doesn't, still allow starting a newly matched workflow (e.g. re-ask
      // for the daily briefing while the previous brief thread is still open).
      let workflowResult =
        workflowAtSend &&
        workflowHasMoreSteps(workflowAtSend.workflowId, workflowAtSend.stepIndex)
          ? resolveWorkflowStep(workflowAtSend, content, {
              selectedInvoiceIds: selectedIds,
            })
          : null;
      if (!workflowResult && matchedWorkflow) {
        workflowResult = startWorkflow(matchedWorkflow, content);
      }

      if (workflowResult) {
        if (workflowAtSend) {
          const completedStep = getWorkflowById(workflowAtSend.workflowId)
            ?.steps[workflowAtSend.stepIndex];
          if (completedStep) {
            const resolvedStep = workflowResult.nextWorkflowState
              ? getWorkflowById(workflowResult.nextWorkflowState.workflowId)
                  ?.steps[workflowResult.nextWorkflowState.stepIndex]
              : undefined;
            onWorkflowStepResolved?.({
              workflowId: workflowAtSend.workflowId,
              workflowStepId: completedStep.id,
              resolvedWorkflowStepId: resolvedStep?.id ?? null,
              userText: content,
            });
          }
        }

        setActiveWorkflow(workflowResult.nextWorkflowState);

        if (workflowResult.assistantMessage?.emailDraft) {
          setSelectedInvoiceIds(new Set());
        }
        if (workflowResult.assistantMessage?.suggestedVatTreatment) {
          setSelectedVatTreatment(
            workflowResult.assistantMessage.suggestedVatTreatment.label,
          );
        }

        if (workflowResult.assistantMessage) {
          const emailedInvoice =
            workflowResult.nextWorkflowState != null &&
            workflowResult.nextWorkflowState.stepIndex ===
              getWorkflowStepIndex(
                workflowResult.nextWorkflowState.workflowId,
                "email-invoice-send",
              );

          setMessages((prev) => {
            const withSentStatus = emailedInvoice
              ? prev.map((message) => {
                  if (
                    message.role !== "assistant" ||
                    !message.invoiceDocument ||
                    message.invoiceDocument.sentStatus !== "Unsent"
                  ) {
                    return message;
                  }

                  // PROTOTYPE: flip the canvas status pill when Send email succeeds
                  return {
                    ...message,
                    invoiceDocument: {
                      ...message.invoiceDocument,
                      sentStatus: "Sent",
                    },
                  };
                })
              : prev;

            const assistantPayload = enrichAssistantPayload(
              withSentStatus,
              workflowResult.assistantMessage!,
            );
            const newMessage: CopilotMessage = {
              role: "assistant",
              ...assistantPayload,
            };
            const next = [...withSentStatus, newMessage];

            if (
              workflowResult.opensCanvas &&
              (newMessage.invoices != null ||
                newMessage.profitChartData != null ||
                newMessage.invoiceDocument != null ||
                newMessage.vatReturn != null ||
                newMessage.outstandingVatActions != null ||
                newMessage.schemeComparison != null ||
                newMessage.businessHealth != null ||
                newMessage.bankReview != null)
            ) {
              const newCanvasIndex = next.length - 1;
              // With side canvases off, daily briefing opens as a page overlay
              // (same route-content pattern as Split), while the chat card still shows.
              if (!COPILOT_CANVAS_ENABLED && newMessage.businessHealth != null) {
                requestOpenDailyBriefing();
              } else {
                window.setTimeout(() => {
                  if (pendingWorkflowCanvasTransitionRef.current) {
                    finishWorkflowCanvasTransition(newCanvasIndex);
                  } else {
                    openCanvasWithLoading(newCanvasIndex);
                  }
                }, 0);
              }
            }

            return next;
          });
        } else {
          cancelWorkflowCanvasTransition();
        }

        if (workflowResult.opensQuickPick) {
          setActiveQuickPick(workflowResult.opensQuickPick);
          setQuickPickOpen(true);
        }
        setIsWaitingForResponse(false);
        return;
      }

      const isPriyaCustomVatReply =
        Boolean(sendOptions?.asParticipant) &&
        workflowAtSend?.workflowId === "outstanding-vat-actions" &&
        getWorkflowById(workflowAtSend.workflowId)?.steps[workflowAtSend.stepIndex]?.id ===
          "unassigned-payment-ask-priya";

      if (isPriyaCustomVatReply && workflowAtSend) {
        const priyaReplyIndex = getWorkflowStepIndex(
          "outstanding-vat-actions",
          "unassigned-payment-priya-reply",
        );
        onWorkflowStepResolved?.({
          workflowId: workflowAtSend.workflowId,
          workflowStepId:
            getWorkflowById(workflowAtSend.workflowId)?.steps[workflowAtSend.stepIndex]?.id ??
            "unassigned-payment-ask-priya",
          resolvedWorkflowStepId: "unassigned-payment-priya-reply",
          userText: content,
        });
        if (priyaReplyIndex >= 0) {
          setActiveWorkflow({
            workflowId: "outstanding-vat-actions",
            stepIndex: priyaReplyIndex,
          });
        }
        setIsWaitingForResponse(false);
        return;
      }

      // PROTOTYPE: "Open {area}" / "Go to {area}" (and Please … variants).
      // Runs even when a workflow is mid-flight so navigation is not trapped
      // behind "couldn't match that to the current task".
      // Quick Pick while any dirty form is on the left and this would leave that page.
      const openArea = parseOpenAreaPrompt(content);
      if (openArea) {
        if (workflowAtSend) {
          cancelWorkflowCanvasTransition();
          setActiveWorkflow(null);
        }
        const blockingForm = getBlockingUnsavedForm(openArea.path);
        if (blockingForm) {
          pendingCustomerDraftRef.current = null;
          pendingInvoiceDraftRef.current = null;
          promptUnsavedFormLeave(
            blockingForm,
            openArea,
            `${blockingForm.label} hasn't been saved yet. Choose what to do before I open ${openArea.title}.`,
          );
          return;
        }

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Opening ${openArea.title}.`,
            navigationLink: { title: openArea.title, path: openArea.path },
          },
        ]);
        setIsWaitingForResponse(false);
        requestCopilotPageOpen(openArea.path);
        return;
      }

      // PROTOTYPE: next MTD Income Tax quarterly return due date + link pod (no auto-nav).
      // Same as open-area — answer even while another workflow (e.g. daily briefing) is open.
      if (isNextQuarterlyReturnDuePrompt(content)) {
        const nextReturn = getNextMtdItQuarterlyReturn();
        if (nextReturn) {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: buildNextQuarterlyReturnDueContent(nextReturn),
              navigationLink: { ...getNextQuarterlyReturnNavigationLink() },
            },
          ]);
          setIsWaitingForResponse(false);
          return;
        }
      }

      if (workflowAtSend) {
        cancelWorkflowCanvasTransition();
        setActiveWorkflow(null);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "I couldn't match that to the current task. Use one of the suggested actions to continue.",
          },
        ]);
        setIsWaitingForResponse(false);
        return;
      }

      // PROTOTYPE: create-customer prompt opens New customer prefilled + summary card
      const customerDraft = parseCreateCustomerPrompt(content);
      if (customerDraft) {
        const blockingForm = getBlockingUnsavedForm(PRODUCT_SHELL_ROUTES.customersNew, {
          forceSamePage: true,
        });
        if (blockingForm) {
          const destinationTitle =
            formatNewCustomerDisplayName(customerDraft) || "New customer";
          pendingCustomerDraftRef.current = customerDraft;
          pendingInvoiceDraftRef.current = null;
          promptUnsavedFormLeave(
            blockingForm,
            {
              title: destinationTitle,
              path: PRODUCT_SHELL_ROUTES.customersNew,
              aliases: [],
            },
            `${blockingForm.label} hasn't been saved yet. Choose what to do before I create ${destinationTitle}.`,
          );
          return;
        }

        applyCreateCustomerDraft(customerDraft);
        setIsWaitingForResponse(false);
        return;
      }

      // PROTOTYPE: unmatched free-text prompts — no workflow / canned reply.
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "This action isn't supported by Copilot",
        },
      ]);
      setIsWaitingForResponse(false);
    }, responseWaitMs);
  };

  const openCanvasForMessage = (messageIndex: number, canvasTitle?: string) => {
    const message = messages[messageIndex];
    // Side canvases are off — reopen daily briefing as the page overlay instead.
    if (!COPILOT_CANVAS_ENABLED && message?.businessHealth) {
      requestOpenDailyBriefing();
      return;
    }
    setIsCanvasExpanded(false);
    const isGettingStartedMessage = canvasTitle === GETTING_STARTED_CANVAS_TITLE;
    openCanvasWithLoading(isGettingStartedMessage ? "getting-started" : messageIndex);
  };

  const handleQuickPickExchange = (userBlock: string, defaultAssistantReply: string) => {
    if (activeQuickPick?.id === UNSAVED_CUSTOMER_LEAVE_QUICK_PICK_ID) {
      const destination = pendingOpenAreaRef.current;
      const pendingDraft = pendingCustomerDraftRef.current;
      const pendingInvoice = pendingInvoiceDraftRef.current;
      const formLabel =
        pendingUnsavedFormRef.current?.label ??
        getActiveUnsavedForm()?.label ??
        "Your changes";
      const destinationTitle = destination?.title ?? "that page";

      if (
        userBlock === UNSAVED_CUSTOMER_LEAVE_DISCARD_OPTION_ID &&
        (destination || pendingDraft || pendingInvoice)
      ) {
        pendingOpenAreaRef.current = null;
        pendingUnsavedFormRef.current = null;
        pendingCustomerDraftRef.current = null;
        pendingInvoiceDraftRef.current = null;
        setActiveUnsavedForm(null);
        allowNextUnsavedFormNavigation();

        if (pendingDraft) {
          setMessages((prev) => [
            ...prev,
            { role: "user", content: `Discard and go to ${destinationTitle}` },
          ]);
          applyCreateCustomerDraft(pendingDraft);
        } else if (pendingInvoice) {
          setMessages((prev) => [
            ...prev,
            { role: "user", content: `Discard and go to ${destinationTitle}` },
          ]);
          applyCreateInvoiceDraft(pendingInvoice.draft, pendingInvoice.assistantContent);
        } else if (destination) {
          setMessages((prev) => [
            ...prev,
            { role: "user", content: `Discard and go to ${destinationTitle}` },
            {
              role: "assistant",
              content: `I've discarded ${formLabel} and opened ${destinationTitle}.`,
            },
          ]);
          requestCopilotPageOpen(destination.path);
        }
      } else if (userBlock === UNSAVED_CUSTOMER_LEAVE_STAY_OPTION_ID) {
        pendingOpenAreaRef.current = null;
        pendingUnsavedFormRef.current = null;
        pendingCustomerDraftRef.current = null;
        pendingInvoiceDraftRef.current = null;
        setMessages((prev) => [
          ...prev,
          { role: "user", content: "Stay on this page" },
          {
            role: "assistant",
            content: `Finish making any changes, then save ${formLabel} when you're done.`,
          },
        ]);
      } else {
        pendingOpenAreaRef.current = null;
        pendingUnsavedFormRef.current = null;
        pendingCustomerDraftRef.current = null;
        pendingInvoiceDraftRef.current = null;
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Finish making any changes, then save ${formLabel} when you're done.`,
          },
        ]);
      }

      setQuickPickOpen(false);
      setActiveQuickPick(null);
      setQuestion("");
      window.setTimeout(focusCopilotTextarea, 0);
      return;
    }

    const isInvoiceDiscount = activeQuickPick?.id === "invoice-discount";
    const isChaseOverdueQuestions = activeQuickPick?.id === "chase-overdue-questions";

    if (isChaseOverdueQuestions && activeWorkflow) {
      const workflowResult = resolveWorkflowStep(activeWorkflow, userBlock, {
        selectedInvoiceIds: [...selectedInvoiceIds],
      });

      setMessages((prev) => {
        const nextMessages: CopilotMessage[] = [
          ...prev,
          { role: "user", content: userBlock },
        ];

        if (workflowResult?.assistantMessage) {
          nextMessages.push({
            role: "assistant",
            ...enrichAssistantPayload(nextMessages, workflowResult.assistantMessage),
          });
        }

        return nextMessages;
      });

      if (workflowResult) {
        setActiveWorkflow(workflowResult.nextWorkflowState);
      }

      setQuickPickOpen(false);
      setActiveQuickPick(null);
      setQuestion("");
      window.setTimeout(focusCopilotTextarea, 0);
      return;
    }

    const invoiceMessage = messages.find(
      (message) =>
        message.role === "assistant" &&
        message.workflowStepId === "show-created-invoice" &&
        message.invoiceDocument
    );
    const invoiceTotalGbp = invoiceMessage?.invoiceDocument
      ? parseMoneyGBP(invoiceMessage.invoiceDocument.total)
      : undefined;
    const discountApplied =
      isInvoiceDiscount &&
      parseInvoiceDiscount(userBlock, invoiceTotalGbp) !== null;

    setMessages((prev) => {
      const assistantReply = isInvoiceDiscount
        ? buildInvoiceDiscountAssistantReply(userBlock, invoiceTotalGbp)
        : defaultAssistantReply;

      const updatedMessages = prev.map((message) => {
        if (
          message.role === "assistant" &&
          message.workflowStepId === "show-created-invoice" &&
          message.invoiceDocument &&
          isInvoiceDiscount
        ) {
          const updatedInvoice = applyDiscountToInvoiceDocument(message.invoiceDocument, userBlock);
          if (!updatedInvoice) {
            return message;
          }
          // Update canvas data only — keep the original chat total as historical context
          return {
            ...message,
            invoiceDocument: updatedInvoice,
          };
        }
        return message;
      });

      return [
        ...updatedMessages,
        { role: "user", content: userBlock },
        {
          role: "assistant",
          content: assistantReply,
          ...(discountApplied
            ? {
                workflowId: "create-invoice-canny-cakes" as const,
                workflowStepId: "apply-discount",
              }
            : {}),
        },
      ];
    });

    if (isInvoiceDiscount) {
      const canvasIndex = openCanvasIndexRef.current;
      if (typeof canvasIndex === "number") {
        beginCanvasLoading();
      }

      if (discountApplied) {
        const applyDiscountStepIndex = getWorkflowStepIndex(
          "create-invoice-canny-cakes",
          "apply-discount"
        );
        if (applyDiscountStepIndex >= 0) {
          setActiveWorkflow({
            workflowId: "create-invoice-canny-cakes",
            stepIndex: applyDiscountStepIndex,
          });
        }
      }
    }

    setQuickPickOpen(false);
    setActiveQuickPick(null);
    setQuestion("");
    window.setTimeout(focusCopilotTextarea, 0);
  };

  // PROTOTYPE: reminder actions become conversational turns without sending a real request.
  // Keep dialog focus in place; quick-pick exchanges move focus back to the composer.
  const recordPaymentReminderAction = (userReply: string, assistantReply: string, focusReply = false) => {
    setMessages((previous) => [
      ...previous,
      { role: "user", content: userReply },
      { role: "assistant", content: assistantReply },
    ]);
    if (focusReply) {
      window.setTimeout(() => {
        const replies = chatScrollRef.current?.querySelectorAll<HTMLElement>(".sage-copilot-message--assistant-bubble");
        replies?.[replies.length - 1]?.focus();
      }, 0);
    }
  };

  const isComposerInert =
    quickPickOpen && (isQuickPickScenario || activeQuickPick != null);

  // Apply before paint so the previous task's canvas never flashes on screen.
  useLayoutEffect(() => {
    if (!chatSidebarOpen) {
      autoSentScenarioRef.current = false;
      appliedSeededScenarioIdRef.current = null;
      pendingWorkflowCanvasTransitionRef.current = false;
      requestCloseDailyBriefing();
      return;
    }

    const seeded = chatScenario?.seededState;
    if (!seeded) {
      appliedSeededScenarioIdRef.current = null;
      requestCloseDailyBriefing();
      return;
    }
    if (appliedSeededScenarioIdRef.current === chatScenario.id) {
      return;
    }

    appliedSeededScenarioIdRef.current = chatScenario.id;
    setMessages(seeded.messages);
    setActiveWorkflow(seeded.activeWorkflow ?? null);
    setQuestion("");
    setIsWaitingForResponse(false);
    setQuickPickOpen(false);
    setActiveQuickPick(null);
    setSelectedInvoiceIds(new Set());
    setSelectedBankTransactionIds(new Set());
    const suggestedTreatment = [...seeded.messages]
      .reverse()
      .find((message) => message.suggestedVatTreatment)?.suggestedVatTreatment;
    setSelectedVatTreatment(suggestedTreatment?.label ?? "");
    pendingWorkflowCanvasTransitionRef.current = false;

    if (typeof seeded.canvasMessageIndex === "number") {
      setIsCanvasExpanded(false);
      const seededMessage = seeded.messages[seeded.canvasMessageIndex];
      if (!COPILOT_CANVAS_ENABLED && seededMessage?.businessHealth) {
        clearCanvasLoadingTimeout();
        setOpenCanvasIndex(null);
        setIsCanvasLoading(false);
        requestOpenDailyBriefing();
      } else {
        // Leaving a briefing thread — don't leave the page overlay stuck open.
        requestCloseDailyBriefing();
        openCanvasWithLoading(seeded.canvasMessageIndex);
      }
    } else {
      requestCloseDailyBriefing();
      clearCanvasLoadingTimeout();
      setOpenCanvasIndex(null);
      setIsCanvasExpanded(false);
      setIsCanvasLoading(false);
    }
  }, [chatSidebarOpen, chatScenario?.id, chatScenario?.seededState]);

  useLayoutEffect(() => {
    if (!chatSidebarOpen) {
      autoSentScenarioRef.current = false;
      return;
    }

    const prompt = chatScenario?.starterQuestion.trim();
    if (chatScenario?.seededState || !chatScenario?.autoSend || !prompt) {
      autoSentScenarioRef.current = false;
      return;
    }

    if (autoSentScenarioRef.current) {
      return;
    }

    autoSentScenarioRef.current = true;
    setIsWaitingForResponse(true);
    setLoadingPhase(0);
    handleSend(prompt);
    // handleSend is stable enough for this one-shot auto-send on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatSidebarOpen, chatScenario?.id, chatScenario?.autoSend, chatScenario?.starterQuestion]);

  const completeBarclaysConnect = () => {
    clearBarclaysFlowTimers();
    setBarclaysConnectOpen(false);
    setMessages((previous) => {
      const withoutWaiting = previous.filter(
        (message) => message.workflowStepId !== "onboarding-bank-waiting",
      );
      return [...withoutWaiting, buildWelcomeBankConnectedMessage()];
    });

    const importTimer = window.setTimeout(() => {
      setMessages((previous) => {
        if (
          previous.some(
            (message) =>
              message.workflowStepId === "onboarding-bank-importing" ||
              message.workflowStepId === "onboarding-bank-imported",
          )
        ) {
          return previous;
        }
        return [...previous, buildWelcomeBankImportingMessage()];
      });

      const importedTimer = window.setTimeout(() => {
        setMessages((previous) => {
          const withoutImporting = previous.filter(
            (message) => message.workflowStepId !== "onboarding-bank-importing",
          );
          if (
            withoutImporting.some(
              (message) => message.workflowStepId === "onboarding-bank-imported",
            )
          ) {
            return withoutImporting;
          }
          return [...withoutImporting, buildWelcomeBankImportedMessage()];
        });
      }, BANK_IMPORTING_TO_IMPORTED_MS);
      barclaysFlowTimersRef.current.push(importedTimer);
    }, BANK_CONNECTED_TO_IMPORTING_MS);
    barclaysFlowTimersRef.current.push(importTimer);
  };

  const cancelBarclaysConnect = () => {
    clearBarclaysFlowTimers();
    setBarclaysConnectOpen(false);
    setMessages((previous) => {
      const withoutWaiting = previous.filter(
        (message) => message.workflowStepId !== "onboarding-bank-waiting",
      );
      return [...withoutWaiting, buildWelcomeBankConnectionCancelledMessage()];
    });
  };

  function startSupportHandoff() {
    if (supportHandoffTimeoutRef.current != null) {
      window.clearTimeout(supportHandoffTimeoutRef.current);
    }

    ++sendGenerationRef.current;
    setIsWaitingForResponse(true);
    setLoadingPhase(0);
    setLoadingKind("support");
    setSupportHandoffScrollRequest((previous) => previous + 1);
    supportHandoffTimeoutRef.current = window.setTimeout(() => {
      supportHandoffTimeoutRef.current = null;
      setMessages((previous) => [...previous, buildSupportHandoffMessage()]);
      setIsWaitingForResponse(false);
      setSupportHandoffScrollRequest((previous) => previous + 1);
    }, SUPPORT_HANDOFF_LOADING_MS);
  }

  function startVariantLiveSupport() {
    if (helpInCopilotVariant === "v1" || helpInCopilotVariant === "v2") {
      window.dispatchEvent(
        new CustomEvent("sage:open-help-support", { detail: { view: "chat" } }),
      );
      return;
    }

    // PROTOTYPE: both v3 variants keep an explicit live-chat request inside Copilot.
    startSupportHandoff();
  }

  function addCopilotHelpFollowUp(content: string) {
    ++sendGenerationRef.current;
    setIsWaitingForResponse(true);
    setLoadingPhase(0);
    setLoadingKind("reply");
    setSupportHandoffScrollRequest((previous) => previous + 1);

    window.setTimeout(() => {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content,
        },
      ]);
      setIsWaitingForResponse(false);
      setSupportHandoffScrollRequest((previous) => previous + 1);
    }, scaleCopilotLoadingMs(COPILOT_RESPONSE_WAIT_MS));
  }

  /** PROTOTYPE: v3-Spec A keeps article follow-up in Copilot rather than live support. */
  function continueSplitTransactionHelp() {
    addCopilotHelpFollowUp(
      "I can help further with splitting a transaction. What would you like to know more about?",
    );
  }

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
    loadingKind,
    supportHandoffScrollRequest,
    isMobile,
    chatPosition,
    setChatPosition,
    chatColumnWidthPx,
    setChatColumnWidthPx,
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
    continueSplitTransactionHelp,
    activeWorkflow,
    openCanvasForMessage,
    chatScenario,
    quickPickOpen,
    activeQuickPick,
    isComposerInert,
    handleQuickPickExchange,
    recordPaymentReminderAction,
    selectedInvoiceIds,
    toggleInvoiceSelection,
    toggleAllInvoiceSelection,
    removeSelectedInvoice,
    selectedBankTransactionIds,
    selectedBankTransactionContexts,
    toggleBankTransactionSelection,
    toggleVisibleBankTransactionSelection,
    selectedVatTreatment,
    setSelectedVatTreatment,
    bankTransactionComposerPillPrefix: BANK_TRANSACTION_COMPOSER_PILL_PREFIX,
    composerAttachment,
    handleComposerFileSelect,
    attachedComposerPills,
    addComposerContextPill,
    focusComposerRequest,
    removeComposerPill,
    barclaysConnectOpen,
    completeBarclaysConnect,
    cancelBarclaysConnect,
    startSupportHandoff,
    invoiceTemplateLayout,
    setInvoiceTemplateLayout,
    invoiceTemplateAccentHex,
    setInvoiceTemplateAccentHex,
    undoLastUserTurn,
  };
}
