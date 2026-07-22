import { useMemo } from "react";
import { IconX } from "@tabler/icons-react";
import { AgentHubContent } from "../../components/agent-hub/AgentHubContent";
import { CopilotChatMessageList } from "../../components/copilot-sidebar/CopilotChatMessageList";
import { CopilotDataCanvas } from "../../components/copilot-sidebar/CopilotDataCanvas";
import { CopilotGettingStartedCanvas } from "../../components/copilot-sidebar/CopilotGettingStartedCanvas";
import { CopilotBusinessHealthCanvas } from "../../components/copilot-sidebar/CopilotBusinessHealthCanvas";
import { CopilotInvoiceCanvas } from "../../components/copilot-sidebar/CopilotInvoiceCanvas";
import { CopilotVatReturnCanvas } from "../../components/copilot-sidebar/CopilotVatReturnCanvas";
import CopilotRecentsMenu from "../../components/copilot-sidebar/CopilotRecentsMenu";
import { hasPendingEmailDraft } from "../../components/copilot-sidebar/invoiceEmailDraft";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { PRODUCT_SHELL_BUSINESS_FEED } from "../../data/productShellNav";
import "../../components/agent-hub/agent-hub.css";
import "../../components/copilot-sidebar/copilot-sidebar.css";
import "./ask-sage-copilot.css";

/**
 * Business feed — Agent Hub landing with task board; drills into Copilot chat on demand.
 * Uses the standard product shell sidebar and header like any other main nav page.
 */
export default function AskSageCopilotPage() {
  const { chat, view, taskName, taskSections, sendPrompt, startAgentHubTask, toggleAgentHubTaskPin, closeChat } =
    useAskSageCopilot();

  const dataMessage =
    typeof chat.openCanvasIndex === "number" ? chat.messages[chat.openCanvasIndex] : undefined;

  const showInvoiceCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.invoiceDocument;

  const showVatReturnCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.vatReturn;

  const showBusinessHealthCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !!dataMessage?.businessHealth;

  const showDataCanvas =
    chat.openCanvasIndex !== null &&
    chat.openCanvasIndex !== "getting-started" &&
    !showBusinessHealthCanvas &&
    !!(dataMessage?.invoices || dataMessage?.profitChartData);

  const keepChatVisibleForEmailDraft = hasPendingEmailDraft(chat.messages);

  const composerPills = useMemo(() => {
    if (!dataMessage?.invoices || chat.selectedInvoiceIds.size === 0) {
      return [];
    }

    return [...chat.selectedInvoiceIds].map((invoiceId) => ({
      id: invoiceId,
      label: invoiceId,
    }));
  }, [chat.selectedInvoiceIds, dataMessage?.invoices]);

  const showChatColumn =
    (!(chat.canvasOpen && chat.isMobile) && !chat.isFullScreen) || keepChatVisibleForEmailDraft;

  const showChatView = view === "chat";
  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;
  // Remount canvas when switching tasks so the previous layout can't flash through
  const canvasInstanceKey =
    chat.chatScenario?.id ??
    (typeof chat.openCanvasIndex === "number"
      ? `msg-${chat.openCanvasIndex}-${dataMessage?.canvasTitle ?? "canvas"}`
      : String(chat.openCanvasIndex));

  return (
    <div
      className={`ask-sage${showChatView && chat.canvasOpen ? " ask-sage--canvas-open" : ""}${
        showChatView && chat.isFullScreen ? " ask-sage--fullscreen" : ""
      }`}
    >
      <section
        className="ask-sage__workspace"
        aria-label={showChatView ? "Ask Sage Copilot chat" : "Business feed"}
      >
        {showChatView ? (
          <>
            {taskTitle ? (
              <header className="ask-sage__task-header">
                <div className="ask-sage__task-header-leading">
                  <h2 className="ask-sage__task-header-title" title={taskTitle}>
                    {taskTitle}
                  </h2>
                  <CopilotRecentsMenu />
                </div>
                <div className="ask-sage__task-header-actions">
                  <button
                    type="button"
                    className="ask-sage__task-header-close"
                    aria-label="Close Copilot"
                    onClick={closeChat}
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
              <CopilotChatMessageList
                variant="v3"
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
                onRemoveComposerPill={chat.removeSelectedInvoice}
                chatColumnWidthPx={chat.chatColumnWidthPx}
              />
            ) : null}

            {chat.openCanvasIndex === "getting-started" ? (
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
            ) : null}

            {showInvoiceCanvas && dataMessage ? (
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
            ) : null}

            {showVatReturnCanvas && dataMessage ? (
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
              />
            ) : null}

            {showBusinessHealthCanvas && dataMessage ? (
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
            ) : null}

            {showDataCanvas && dataMessage ? (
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
            ) : null}
            </div>
          </>
        ) : (
          <div className="ask-sage__hub">
            <AgentHubContent
              className="agent-hub-page ask-sage__agent-hub"
              title={PRODUCT_SHELL_BUSINESS_FEED.label}
              taskSections={taskSections}
              onSendPrompt={sendPrompt}
              onStartTask={startAgentHubTask}
              onToggleTaskPin={toggleAgentHubTaskPin}
            />
          </div>
        )}
      </section>
    </div>
  );
}
