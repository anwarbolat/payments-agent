import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  IconBuildingBank,
  IconEdit,
  IconFileInvoice,
  IconMaximize,
  IconMinimize,
  IconPaperclip,
  IconX,
} from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { CopilotBackToButton } from "../../components/copilot-sidebar/CopilotBackToButton";
import CopilotSupportChatIndicator from "../../components/copilot-sidebar/CopilotSupportChatIndicator";
import {
  AgentHubComposer,
  type AgentHubComposerSendMetadata,
} from "../../components/agent-hub/AgentHubComposer";
import type { CopilotComposerPill, CopilotSendOptions } from "../../components/copilot-sidebar/types";
import {
  ASK_PRIYA_VAT_ACTION_LABEL,
  CLOSE_AND_RETURN_TO_VAT_LABEL,
  RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL,
} from "../../components/copilot-sidebar/constants";
import {
  getPriyaFeedMember,
  OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE,
} from "../../data/vatAskPriyaHandoff";
import {
  COPILOT_DEFAULT_PLACEHOLDER,
  getCopilotContextualPlaceholder,
} from "../../data/copilotContextualPlaceholder";
import { isViewingAsAccountant } from "../../data/productShellNav";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { WELCOME_ONBOARDING_RESPONSE_PRESET } from "../../components/copilot-sidebar/welcomeOnboardingChat";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { hasPendingEmailDraft } from "../../components/copilot-sidebar/invoiceEmailDraft";
import { COPILOT_CANVAS_ENABLED } from "../../components/copilot-sidebar/constants";
import RouteFallback from "../../components/RouteFallback";
import "../../components/copilot-sidebar/copilot-sidebar.css";

const CopilotChatMessageList = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotChatMessageList");
  return { default: module.CopilotChatMessageList };
});

const CopilotHelpArticle = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotHelpArticle");
  return { default: module.CopilotHelpArticle };
});

const CopilotGettingStartedCanvas = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotGettingStartedCanvas");
  return { default: module.CopilotGettingStartedCanvas };
});

const CopilotInvoiceCanvas = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotInvoiceCanvas");
  return { default: module.CopilotInvoiceCanvas };
});

const CopilotVatReturnCanvas = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotVatReturnCanvas");
  return { default: module.CopilotVatReturnCanvas };
});

const CopilotBusinessHealthCanvas = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotBusinessHealthCanvas");
  return { default: module.CopilotBusinessHealthCanvas };
});

const CopilotDataCanvas = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotDataCanvas");
  return { default: module.CopilotDataCanvas };
});

const CopilotBankReviewCanvas = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotBankReviewCanvas");
  return { default: module.CopilotBankReviewCanvas };
});

const CopilotInvoiceTemplateCanvas = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotInvoiceTemplateCanvas");
  return { default: module.CopilotInvoiceTemplateCanvas };
});

const CopilotRecentsMenu = lazy(() => import("../../components/copilot-sidebar/CopilotRecentsMenu"));
const CopilotConversationsHistory = lazy(
  () => import("../../components/copilot-sidebar/CopilotConversationsHistory"),
);
const BarclaysConnectBrowserMock = lazy(
  () => import("../../components/copilot-sidebar/BarclaysConnectBrowserMock"),
);

type AskSageChatViewProps = {
  chat: ReturnType<typeof useAskSageCopilot>["chat"];
  taskTitle: string | null;
  onCloseChat: () => void;
  onUndoLastUserTurn?: () => void;
};

/**
 * Copilot chat + canvas panel — loaded on demand so the Business feed hub stays lean.
 */
export default function AskSageChatView({
  chat,
  taskTitle,
  onCloseChat,
  onUndoLastUserTurn,
}: AskSageChatViewProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { mode, audience } = useNavigationPreferences();
  const {
    runCopilotAction,
    vatAskPriyaStatus,
    openNewChat,
    openExistingChat,
    sendPrompt,
    syncCurrentChatToRecents,
    selectedId,
    copilotPresentation,
    setCopilotPresentation,
    copilotDockMaximized,
    setCopilotDockMaximized,
    startScreen,
  } = useAskSageCopilot();
  const [showConversationsHistory, setShowConversationsHistory] = useState(false);
  const [helpArticleUrl, setHelpArticleUrl] = useState<string | null>(null);

  useEffect(() => {
    const restoreHelpArticle = (event: Event) => {
      const articleUrl = event instanceof CustomEvent ? event.detail?.articleUrl : undefined;
      if (typeof articleUrl === "string") setHelpArticleUrl(articleUrl);
    };
    window.addEventListener("sage:restore-copilot-help-article", restoreHelpArticle);
    return () => window.removeEventListener("sage:restore-copilot-help-article", restoreHelpArticle);
  }, []);

  const headerTitle = taskTitle ?? "New chat";
  const contextualPlaceholder = getCopilotContextualPlaceholder(pathname);
  const composerPlaceholder =
    copilotPresentation === "docked"
      ? COPILOT_DEFAULT_PLACEHOLDER
      : contextualPlaceholder;
  // Homepage ask box has no product-context cards. When Ask Copilot attaches a
  // transaction, use the standard chat composer so the card shows above the field.
  const useHomepageComposer =
    headerTitle === "New chat" && chat.attachedComposerPills.length === 0;
  const isFullscreenChat = copilotPresentation === "fullscreen";
  const isCompactSizeAction = isFullscreenChat || copilotDockMaximized;
  const dataMessage =
    typeof chat.openCanvasIndex === "number" ? chat.messages[chat.openCanvasIndex] : undefined;

  const showInvoiceCanvas =
    COPILOT_CANVAS_ENABLED &&
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.invoiceDocument;

  const showVatReturnCanvas =
    COPILOT_CANVAS_ENABLED &&
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!(
      dataMessage?.vatReturn ||
      dataMessage?.outstandingVatActions ||
      dataMessage?.schemeComparison
    );

  const showBusinessHealthCanvas =
    COPILOT_CANVAS_ENABLED &&
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.businessHealth;

  const showBankReviewCanvas =
    COPILOT_CANVAS_ENABLED &&
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.bankReview;

  const showInvoiceTemplateCanvas =
    COPILOT_CANVAS_ENABLED &&
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.invoiceTemplatePreview;

  const showDataCanvas =
    COPILOT_CANVAS_ENABLED &&
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !showBusinessHealthCanvas &&
    !showBankReviewCanvas &&
    !showInvoiceTemplateCanvas &&
    !!(dataMessage?.invoices || dataMessage?.profitChartData);

  const keepChatVisibleForEmailDraft = hasPendingEmailDraft(chat.messages);

  const composerPills = useMemo(() => {
    const pills: CopilotComposerPill[] = [];

    if (chat.composerAttachment) {
      pills.push({
        id: "composer-attachment",
        label: chat.composerAttachment.name,
        subtitle: "File",
        icon: IconPaperclip,
      });
    }

    if (dataMessage?.invoices && chat.selectedInvoiceIds.size > 0) {
      [...chat.selectedInvoiceIds].forEach((invoiceId) => {
        pills.push({
          id: invoiceId,
          label: invoiceId,
          subtitle: "Invoice",
          icon: IconFileInvoice,
        });
      });
    }

    chat.selectedBankTransactionContexts.forEach((transaction) => {
      pills.push({
        id: `${chat.bankTransactionComposerPillPrefix}${transaction.id}`,
        label: transaction.label,
        subtitle: "Bank transaction",
        icon: IconBuildingBank,
      });
    });

    chat.attachedComposerPills.forEach((pill) => {
      pills.push(pill);
    });

    return pills;
  }, [
    chat.attachedComposerPills,
    chat.bankTransactionComposerPillPrefix,
    chat.composerAttachment,
    chat.selectedBankTransactionContexts,
    chat.selectedInvoiceIds,
    dataMessage?.invoices,
  ]);

  const showChatColumn =
    (!(chat.canvasOpen && chat.isMobile) && !chat.isFullScreen) || keepChatVisibleForEmailDraft;

  const isOutstandingVatThread = useMemo(() => {
    if (taskTitle === OUTSTANDING_VAT_ASK_PRIYA_CHAT_TITLE) {
      return true;
    }
    return (
      chat.chatScenario?.seededState?.activeWorkflow?.workflowId ===
        "outstanding-vat-actions" ||
      chat.messages.some((message) => message.workflowId === "outstanding-vat-actions")
    );
  }, [chat.chatScenario?.seededState?.activeWorkflow?.workflowId, chat.messages, taskTitle]);

  const handleChatSend = useCallback(
    (messageOverride?: string, sendOptions?: CopilotSendOptions) => {
      const text = (typeof messageOverride === "string" ? messageOverride : chat.question).trim();
      const normalized = text.toLowerCase();

      if (normalized === CLOSE_AND_RETURN_TO_VAT_LABEL.toLowerCase()) {
        onCloseChat();
        navigate("/vat");
        return;
      }

      let options = sendOptions ?? {};

      if (normalized === ASK_PRIYA_VAT_ACTION_LABEL.toLowerCase()) {
        options = { ...options, skipUserMessage: true };
      }

      if (
        vatAskPriyaStatus === "awaiting" &&
        isViewingAsAccountant({ mode, audience, pathname }) &&
        isOutstandingVatThread
      ) {
        if (normalized === RECOMMEND_LOGGING_AS_INCOME_VAT_ACTION_LABEL.toLowerCase()) {
          options = { ...options, skipUserMessage: true };
        } else if (text) {
          options = { ...options, asParticipant: getPriyaFeedMember() };
        }
      }

      chat.handleSend(messageOverride, options);
    },
    [
      audience,
      chat,
      isOutstandingVatThread,
      mode,
      navigate,
      onCloseChat,
      pathname,
      vatAskPriyaStatus,
    ],
  );

  const handleNewChat = useCallback(() => {
    // Leave Conversations history if open, then start blank in this shell —
    // docked sidebar stays docked; fullscreen / maximised stays full width.
    setShowConversationsHistory(false);
    openNewChat();
  }, [openNewChat]);

  const handleHomepageComposerSend = (
    prompt: string,
    metadata?: AgentHubComposerSendMetadata,
  ) => {
    if (metadata?.actionId) {
      runCopilotAction(metadata.actionId, prompt);
      return;
    }
    // First message on a blank chat — derive the header title from the prompt
    // (replaces the “Recents” label; the control still opens recent chats).
    sendPrompt(prompt);
  };

  const canvasInstanceKey =
    chat.chatScenario?.id ??
    (typeof chat.openCanvasIndex === "number"
      ? `msg-${chat.openCanvasIndex}-${dataMessage?.canvasTitle ?? "canvas"}`
      : String(chat.openCanvasIndex));

  // First-time onboarding: no prior chats exist, so hide the recents switcher.
  const showRecentsMenu =
    chat.chatScenario?.responsePreset !== WELCOME_ONBOARDING_RESPONSE_PRESET;

  // Same Recents / Settings overlay in docked and maximised — no separate rail chrome.
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      // Nested menus, modals, and the page-level daily briefing close themselves.
      if (document.querySelector(".barclays-connect-mock")) return;
      if (document.querySelector(".product-shell-card-dialog__overlay")) return;
      if (document.querySelector(".bank-match-workspace--briefing")) return;
      if (chat.quickPickOpen) return;

      event.preventDefault();
      if (helpArticleUrl) {
        setHelpArticleUrl(null);
        return;
      }
      if (showConversationsHistory) {
        setShowConversationsHistory(false);
        return;
      }
      onCloseChat();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [chat.quickPickOpen, helpArticleUrl, onCloseChat, showConversationsHistory]);

  const chatPanelHeader = (
    <header className="ask-sage__task-header">
      <div className="ask-sage__task-header-leading">
        {helpArticleUrl ? (
          <CopilotBackToButton onClick={() => setHelpArticleUrl(null)} />
        ) : showRecentsMenu ? (
          <Suspense
            fallback={
              <h2 className="ask-sage__task-header-title" title={headerTitle}>
                {headerTitle === "New chat" ? "Recents" : headerTitle}
              </h2>
            }
          >
            <CopilotRecentsMenu
              label={headerTitle === "New chat" ? "Recents" : headerTitle}
              onOpenHistory={() => {
                // Persist the open named thread so it shows under Today.
                syncCurrentChatToRecents();
                setShowConversationsHistory(true);
              }}
            />
          </Suspense>
        ) : (
          <h2 className="ask-sage__task-header-title" title={headerTitle}>
            {headerTitle}
          </h2>
        )}
      </div>
      <div className="ask-sage__task-header-actions">
        <button
          type="button"
          className="ask-sage__task-header-action"
          aria-label="New chat"
          data-compact-label="New chat"
          onClick={() => {
            setHelpArticleUrl(null);
            handleNewChat();
          }}
        >
          <ShellIcon icon={IconEdit} size={18} />
        </button>
        <CopilotSupportChatIndicator />
        <button
          type="button"
          className="ask-sage__task-header-action"
          aria-label={
            isFullscreenChat
              ? "Minimise Copilot to sidebar"
              : copilotDockMaximized
                ? "Restore Copilot size"
                : "Maximise Copilot"
          }
          data-compact-label={
            isFullscreenChat
              ? "Minimise"
              : copilotDockMaximized
                ? "Restore size"
                : "Maximise"
          }
          onClick={() => {
            // Home-screen full chat → dock as the right sidebar.
            if (isFullscreenChat) {
              setCopilotDockMaximized(false);
              setCopilotPresentation("docked");
              return;
            }
            setCopilotDockMaximized(!copilotDockMaximized);
          }}
        >
          <ShellIcon
            icon={isCompactSizeAction ? IconMinimize : IconMaximize}
            size={18}
          />
        </button>
        <button
          type="button"
          className="ask-sage__task-header-close"
          aria-label="Close Copilot"
          data-compact-label="Close"
          onClick={onCloseChat}
        >
          <ShellIcon icon={IconX} size={18} />
        </button>
      </div>
    </header>
  );

  return (
    <div className="ask-sage__chat-panel">
      {helpArticleUrl ? (
        <div className="ask-sage__chat-main">
          {chatPanelHeader}
          <Suspense fallback={<RouteFallback />}>
            <CopilotHelpArticle
              url={helpArticleUrl}
              onBackToCopilot={() => setHelpArticleUrl(null)}
              onContactSupport={() => {
                setHelpArticleUrl(null);
                  window.dispatchEvent(
                    new CustomEvent("sage:open-help-support", {
                      detail: { view: "chat", articleUrl: helpArticleUrl },
                    }),
                  );
              }}
              showBackButton={false}
            />
          </Suspense>
        </div>
      ) : showConversationsHistory ? (
        <Suspense fallback={<RouteFallback />}>
          <CopilotConversationsHistory
            selectedChatId={selectedId}
            onBack={() => setShowConversationsHistory(false)}
            onNewChat={handleNewChat}
            onSelectChat={(id) => {
              setShowConversationsHistory(false);
              openExistingChat(id);
            }}
          />
        </Suspense>
      ) : (
        <div className="ask-sage__chat-main">
          {chatPanelHeader}
      <div
        className={`ask-sage__chat-row${
          chat.canvasOpen && !chat.isMobile ? " ask-sage__chat-row--with-canvas" : ""
        }`}
      >
        {showChatColumn ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotChatMessageList
              messages={chat.messages}
              openCanvasIndex={chat.openCanvasIndex}
              isWaitingForResponse={chat.isWaitingForResponse}
              loadingPhase={chat.loadingPhase}
              loadingKind={chat.loadingKind}
              supportHandoffScrollRequest={chat.supportHandoffScrollRequest}
              isMobile={chat.isMobile}
              canvasOpen={chat.canvasOpen}
              isFullScreen={chat.isFullScreen}
              chatScrolled={chat.chatScrolled}
              question={chat.question}
              setQuestion={chat.setQuestion}
              isCanvasLoading={chat.isCanvasLoading}
              latestOpenBtnRef={chat.latestOpenBtnRef}
              chatScrollRef={chat.chatScrollRef}
              onSend={handleChatSend}
              onChatScroll={chat.handleChatScroll}
              onOpenCanvas={
                COPILOT_CANVAS_ENABLED
                  ? chat.openCanvasForMessage
                  : (messageIndex) => {
                      if (chat.messages[messageIndex]?.businessHealth) {
                        chat.openCanvasForMessage(messageIndex);
                      }
                    }
              }
              startScreen={startScreen}
              chatScenario={chat.chatScenario}
              quickPickOpen={chat.quickPickOpen}
              activeQuickPick={chat.activeQuickPick}
              isComposerInert={chat.isComposerInert}
              onQuickPickExchange={chat.handleQuickPickExchange}
              composerPills={composerPills}
              onRemoveComposerPill={chat.removeComposerPill}
              composerPillsPlacement="cards"
              preserveContextCardHeight={composerPills.length > 0}
              focusAtEndRequest={chat.focusComposerRequest}
              onFileSelect={chat.handleComposerFileSelect}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              selectedVatTreatment={chat.selectedVatTreatment}
              invoiceTemplateLayout={chat.invoiceTemplateLayout}
              invoiceTemplateAccentHex={chat.invoiceTemplateAccentHex}
              onInvoiceTemplateLayoutChange={chat.setInvoiceTemplateLayout}
              onInvoiceTemplateAccentHexChange={chat.setInvoiceTemplateAccentHex}
              onUndoLastUserTurn={onUndoLastUserTurn ?? chat.undoLastUserTurn}
              onOpenHelpArticle={setHelpArticleUrl}
              composerPlaceholder={composerPlaceholder}
              footerComposer={useHomepageComposer ? (
                <div className="ask-sage__new-chat-composer">
                  <AgentHubComposer
                    initialPrompt={chat.question}
                    onSend={handleHomepageComposerSend}
                    isWaitingForResponse={chat.isWaitingForResponse}
                    isCanvasLoading={chat.isCanvasLoading}
                    variant="feed-v3"
                    defaultMultilineLayout={false}
                    composerPillsPlacement="cards"
                    placeholder={composerPlaceholder}
                    ariaLabel={composerPlaceholder}
                    showQuickActions={false}
                  />
                </div>
              ) : undefined}
            />
          </Suspense>
        ) : null}

        {COPILOT_CANVAS_ENABLED && chat.openCanvasIndex === "getting-started" ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotGettingStartedCanvas
              key={canvasInstanceKey}
              isMobile={chat.isMobile}
              isFullScreen={chat.isFullScreen}
              chatPosition={chat.chatPosition}
              isCanvasLoading={chat.isCanvasLoading}
              gettingStartedPrompts={chat.gettingStartedPrompts}
              onBackToChat={() => chat.setOpenCanvasIndex(null)}
              onMinimise={() => chat.setIsCanvasExpanded(false)}
              onExpand={() => chat.setIsCanvasExpanded(true)}
              onHide={() => chat.setOpenCanvasIndex(null)}
              onSendPrompt={handleChatSend}
            />
          </Suspense>
        ) : null}

        {showInvoiceCanvas && dataMessage ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotInvoiceCanvas
              key={canvasInstanceKey}
              message={dataMessage}
              isMobile={chat.isMobile}
              isFullScreen={chat.isFullScreen}
              chatPosition={chat.chatPosition}
              isCanvasLoading={chat.isCanvasLoading}
              onBackToChat={() => chat.setOpenCanvasIndex(null)}
              onMinimise={() => chat.setIsCanvasExpanded(false)}
              onExpand={() => chat.setIsCanvasExpanded(true)}
              onHide={() => {
                chat.setIsCanvasExpanded(false);
                chat.setOpenCanvasIndex(null);
              }}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              onChatColumnWidthChange={chat.setChatColumnWidthPx}
            />
          </Suspense>
        ) : null}

        {showVatReturnCanvas && dataMessage ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotVatReturnCanvas
              key={canvasInstanceKey}
              message={dataMessage}
              isMobile={chat.isMobile}
              isFullScreen={chat.isFullScreen}
              chatPosition={chat.chatPosition}
              isCanvasLoading={chat.isCanvasLoading}
              onBackToChat={() => chat.setOpenCanvasIndex(null)}
              onMinimise={() => chat.setIsCanvasExpanded(false)}
              onExpand={() => chat.setIsCanvasExpanded(true)}
              onHide={() => {
                chat.setIsCanvasExpanded(false);
                chat.setOpenCanvasIndex(null);
              }}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              onChatColumnWidthChange={chat.setChatColumnWidthPx}
              selectedVatTreatment={chat.selectedVatTreatment}
              onVatTreatmentChange={chat.setSelectedVatTreatment}
            />
          </Suspense>
        ) : null}

        {showBusinessHealthCanvas && dataMessage ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotBusinessHealthCanvas
              key={canvasInstanceKey}
              message={dataMessage}
              isMobile={chat.isMobile}
              isFullScreen={chat.isFullScreen}
              chatPosition={chat.chatPosition}
              isCanvasLoading={chat.isCanvasLoading}
              onBackToChat={() => chat.setOpenCanvasIndex(null)}
              onMinimise={() => chat.setIsCanvasExpanded(false)}
              onExpand={() => chat.setIsCanvasExpanded(true)}
              onHide={() => {
                chat.setIsCanvasExpanded(false);
                chat.setOpenCanvasIndex(null);
              }}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              onChatColumnWidthChange={chat.setChatColumnWidthPx}
            />
          </Suspense>
        ) : null}

        {showBankReviewCanvas && dataMessage ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotBankReviewCanvas
              key={canvasInstanceKey}
              message={dataMessage}
              isMobile={chat.isMobile}
              isFullScreen={chat.isFullScreen}
              chatPosition={chat.chatPosition}
              isCanvasLoading={chat.isCanvasLoading}
              onBackToChat={() => chat.setOpenCanvasIndex(null)}
              onMinimise={() => chat.setIsCanvasExpanded(false)}
              onExpand={() => chat.setIsCanvasExpanded(true)}
              onHide={() => {
                chat.setIsCanvasExpanded(false);
                chat.setOpenCanvasIndex(null);
              }}
              onSendPrompt={handleChatSend}
              selectedTransactionIds={chat.selectedBankTransactionIds}
              onTransactionSelectionChange={chat.toggleBankTransactionSelection}
              onVisibleTransactionSelectionChange={chat.toggleVisibleBankTransactionSelection}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              onChatColumnWidthChange={chat.setChatColumnWidthPx}
            />
          </Suspense>
        ) : null}

        {showDataCanvas && dataMessage ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotDataCanvas
              key={canvasInstanceKey}
              message={dataMessage}
              isMobile={chat.isMobile}
              isFullScreen={chat.isFullScreen}
              chatPosition={chat.chatPosition}
              isCanvasLoading={chat.isCanvasLoading}
              pagerPage={chat.pagerPage}
              onPagerChange={chat.setPagerPage}
              selectedInvoiceIds={chat.selectedInvoiceIds}
              onToggleInvoiceSelection={chat.toggleInvoiceSelection}
              onToggleAllInvoiceSelection={chat.toggleAllInvoiceSelection}
              onBackToChat={() => chat.setOpenCanvasIndex(null)}
              onMinimise={() => chat.setIsCanvasExpanded(false)}
              onExpand={() => chat.setIsCanvasExpanded(true)}
              onHide={() => {
                chat.setIsCanvasExpanded(false);
                chat.setOpenCanvasIndex(null);
              }}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              onChatColumnWidthChange={chat.setChatColumnWidthPx}
            />
          </Suspense>
        ) : null}

        {showInvoiceTemplateCanvas && dataMessage ? (
          <Suspense fallback={<RouteFallback />}>
            <CopilotInvoiceTemplateCanvas
              key={canvasInstanceKey}
              message={dataMessage}
              accentHex={chat.invoiceTemplateAccentHex}
              selectedLayout={chat.invoiceTemplateLayout}
              isMobile={chat.isMobile}
              isFullScreen={chat.isFullScreen}
              chatPosition={chat.chatPosition}
              isCanvasLoading={chat.isCanvasLoading}
              onBackToChat={() => chat.setOpenCanvasIndex(null)}
              onMinimise={() => chat.setIsCanvasExpanded(false)}
              onExpand={() => chat.setIsCanvasExpanded(true)}
              onHide={() => {
                chat.setIsCanvasExpanded(false);
                chat.setOpenCanvasIndex(null);
              }}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              onChatColumnWidthChange={chat.setChatColumnWidthPx}
            />
          </Suspense>
        ) : null}
      </div>

      {chat.barclaysConnectOpen ? (
        <Suspense fallback={null}>
          <BarclaysConnectBrowserMock
            open={chat.barclaysConnectOpen}
            onConnect={chat.completeBarclaysConnect}
            onCancel={chat.cancelBarclaysConnect}
          />
        </Suspense>
      ) : null}
        </div>
      )}
    </div>
  );
}
