import { lazy, Suspense, useEffect, useMemo } from "react";
import {
  IconBuildingBank,
  IconFileInvoice,
  IconPaperclip,
  IconX,
} from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import {
  AgentHubComposer,
  type AgentHubComposerSendMetadata,
} from "../../components/agent-hub/AgentHubComposer";
import type { CopilotComposerPill } from "../../components/copilot-sidebar/types";
import { WELCOME_ONBOARDING_RESPONSE_PRESET } from "../../components/copilot-sidebar/welcomeOnboardingChat";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { hasPendingEmailDraft } from "../../components/copilot-sidebar/invoiceEmailDraft";
import RouteFallback from "../../components/RouteFallback";
import "../../components/copilot-sidebar/copilot-sidebar.css";

const CopilotChatMessageList = lazy(async () => {
  const module = await import("../../components/copilot-sidebar/CopilotChatMessageList");
  return { default: module.CopilotChatMessageList };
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
  const { runCopilotAction } = useAskSageCopilot();
  const useHomepageComposer = taskTitle === "New chat";
  const dataMessage =
    typeof chat.openCanvasIndex === "number" ? chat.messages[chat.openCanvasIndex] : undefined;

  const showInvoiceCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.invoiceDocument;

  const showVatReturnCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!(
      dataMessage?.vatReturn ||
      dataMessage?.outstandingVatActions ||
      dataMessage?.schemeComparison
    );

  const showBusinessHealthCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.businessHealth;

  const showBankReviewCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.bankReview;

  const showInvoiceTemplateCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.invoiceTemplatePreview;

  const showDataCanvas =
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

    return pills;
  }, [
    chat.bankTransactionComposerPillPrefix,
    chat.composerAttachment,
    chat.selectedBankTransactionContexts,
    chat.selectedInvoiceIds,
    dataMessage?.invoices,
  ]);

  const showChatColumn =
    (!(chat.canvasOpen && chat.isMobile) && !chat.isFullScreen) || keepChatVisibleForEmailDraft;

  const handleHomepageComposerSend = (
    prompt: string,
    metadata?: AgentHubComposerSendMetadata,
  ) => {
    if (metadata?.actionId) {
      runCopilotAction(metadata.actionId, prompt);
      return;
    }
    chat.handleSend(prompt);
  };

  const canvasInstanceKey =
    chat.chatScenario?.id ??
    (typeof chat.openCanvasIndex === "number"
      ? `msg-${chat.openCanvasIndex}-${dataMessage?.canvasTitle ?? "canvas"}`
      : String(chat.openCanvasIndex));

  // First-time onboarding: no prior chats exist, so hide the recents switcher.
  const showRecentsMenu =
    chat.chatScenario?.responsePreset !== WELCOME_ONBOARDING_RESPONSE_PRESET;

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      // Nested menus and modals close themselves on Escape.
      if (document.querySelector(".ask-sage__recents-menu")) return;
      if (document.querySelector(".barclays-connect-mock")) return;
      if (document.querySelector(".product-shell-card-dialog__overlay")) return;
      if (chat.quickPickOpen) return;

      event.preventDefault();
      onCloseChat();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [chat.quickPickOpen, onCloseChat]);

  return (
    <div className="ask-sage__chat-panel">
      {taskTitle ? (
        <header className="ask-sage__task-header">
          <div className="ask-sage__task-header-leading">
            <h2 className="ask-sage__task-header-title" title={taskTitle}>
              {taskTitle}
            </h2>
            {showRecentsMenu ? (
              <Suspense fallback={null}>
                <CopilotRecentsMenu />
              </Suspense>
            ) : null}
          </div>
          <div className="ask-sage__task-header-actions">
            <button
              type="button"
              className="ask-sage__task-header-close"
              aria-label="Close Copilot"
              onClick={onCloseChat}
            >
              <ShellIcon icon={IconX} size={18} />
            </button>
          </div>
        </header>
      ) : null}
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
              isMobile={chat.isMobile}
              canvasOpen={chat.canvasOpen}
              isFullScreen={chat.isFullScreen}
              chatScrolled={chat.chatScrolled}
              question={chat.question}
              setQuestion={chat.setQuestion}
              isCanvasLoading={chat.isCanvasLoading}
              welcomeSuggestions={chat.welcomeSuggestions}
              featuredWorkflowPrompts={chat.featuredWorkflowPrompts}
              latestOpenBtnRef={chat.latestOpenBtnRef}
              chatScrollRef={chat.chatScrollRef}
              onSend={chat.handleSend}
              onChatScroll={chat.handleChatScroll}
              onOpenCanvas={chat.openCanvasForMessage}
              chatScenario={chat.chatScenario}
              quickPickOpen={chat.quickPickOpen}
              activeQuickPick={chat.activeQuickPick}
              isComposerInert={chat.isComposerInert}
              onQuickPickExchange={chat.handleQuickPickExchange}
              composerPills={composerPills}
              onRemoveComposerPill={chat.removeComposerPill}
              composerPillsPlacement={chat.selectedBankTransactionContexts.length > 0
                ? "cards"
                : "drawer"}
              onFileSelect={chat.handleComposerFileSelect}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              selectedVatTreatment={chat.selectedVatTreatment}
              invoiceTemplateLayout={chat.invoiceTemplateLayout}
              invoiceTemplateAccentHex={chat.invoiceTemplateAccentHex}
              onInvoiceTemplateLayoutChange={chat.setInvoiceTemplateLayout}
              onInvoiceTemplateAccentHexChange={chat.setInvoiceTemplateAccentHex}
              onUndoLastUserTurn={onUndoLastUserTurn ?? chat.undoLastUserTurn}
              showWelcome={!useHomepageComposer && !chat.chatScenario?.autoSend}
              showWelcomeSuggestions={!useHomepageComposer && !chat.chatScenario?.autoSend}
              footerComposer={useHomepageComposer ? (
                <div className="ask-sage__new-chat-composer">
                  <AgentHubComposer
                    onSend={handleHomepageComposerSend}
                    isWaitingForResponse={chat.isWaitingForResponse}
                    isCanvasLoading={chat.isCanvasLoading}
                    variant="feed-v3"
                    composerPillsPlacement="cards"
                    placeholder="Message Sage Copilot"
                    showQuickActions={false}
                  />
                </div>
              ) : undefined}
            />
          </Suspense>
        ) : null}

        {chat.openCanvasIndex === "getting-started" ? (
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
              onSendPrompt={chat.handleSend}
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
              onSendPrompt={chat.handleSend}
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
  );
}
