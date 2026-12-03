import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import Button from "carbon-react/lib/components/button";
import Sidebar from "carbon-react/lib/components/sidebar";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import {
  IconBuildingBank,
  IconFileInvoice,
  IconPaperclip,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import copilotLogo from "../../assets/copilot-logo.png";
import { CopilotChatMessageList } from "./CopilotChatMessageList";
import { CopilotGettingStartedCanvas } from "./CopilotGettingStartedCanvas";
import { CopilotDataCanvas } from "./CopilotDataCanvas";
import { CopilotBusinessHealthCanvas } from "./CopilotBusinessHealthCanvas";
import { CopilotInvoiceCanvas } from "./CopilotInvoiceCanvas";
import { COPILOT_CANVAS_ENABLED } from "./constants";
import { CopilotVatReturnCanvas } from "./CopilotVatReturnCanvas";
import { CopilotBankReviewCanvas } from "./CopilotBankReviewCanvas";
import { CopilotInvoiceTemplateCanvas } from "./CopilotInvoiceTemplateCanvas";
import { CopilotHelpArticle } from "./CopilotHelpArticle";
import { useCopilotChat } from "./useCopilotChat";
import { hasPendingEmailDraft } from "./invoiceEmailDraft";
import type { CopilotChatScenario, CopilotComposerPill } from "./types";

type CopilotChatSidebarProps = {
  open: boolean;
  onClose: () => void;
  chatScenario?: CopilotChatScenario | null;
};

export function CopilotChatSidebar({
  open,
  onClose,
  chatScenario = null,
}: CopilotChatSidebarProps) {
  const chat = useCopilotChat(open, chatScenario);
  const [helpArticleUrl, setHelpArticleUrl] = useState<string | null>(null);

  useEffect(() => {
    const restoreHelpArticle = (event: Event) => {
      const articleUrl = event instanceof CustomEvent ? event.detail?.articleUrl : undefined;
      if (typeof articleUrl === "string") setHelpArticleUrl(articleUrl);
    };
    window.addEventListener("sage:restore-copilot-help-article", restoreHelpArticle);
    return () => window.removeEventListener("sage:restore-copilot-help-article", restoreHelpArticle);
  }, []);

  const handleClose = () => {
    chat.closeChatSidebar();
    onClose();
  };

  const dataMessage =
    typeof chat.openCanvasIndex === "number"
      ? chat.messages[chat.openCanvasIndex]
      : undefined;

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
    !showInvoiceTemplateCanvas &&
    (dataMessage?.invoices || dataMessage?.profitChartData);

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

  return (
    <Sidebar
      open={open}
      onCancel={handleClose}
      topModalOverride
      disableAutoFocus
      width={
        chat.isFullScreen
          ? "100vw"
          : chat.canvasOpen && chat.isMobile
          ? "100vw"
          : chat.canvasOpen
          ? "95vw"
          : undefined
      }
      className={`sage-copilot-sidebar ${chat.canvasOpen ? "sage-copilot-sidebar--expanded" : ""} ${chat.isFullScreen ? "sage-copilot-sidebar--fullscreen" : ""} ${chat.canvasOpen && chat.isMobile ? "sage-copilot-sidebar--mobile-full" : ""}`}
      aria-label="Sage Copilot chat"
      header={
        <Box className="sage-copilot-sidebar__header" display="flex" alignItems="center" width="100%" color="var(--colorsUtilityYang100)">
          <Box className="sage-copilot-sidebar__header-brand">
            <img
              src={copilotLogo}
              alt=""
              aria-hidden="true"
              className="sage-copilot-sidebar__header-logo"
            />
            <Typography
              as="h2"
              className="sage-copilot-sidebar__header-title"
              margin={0}
            >
              Sage Copilot
            </Typography>
          </Box>
          <Box marginLeft="auto" flex="0 0 auto" display="flex" alignItems="center">
            <ActionPopover
              aria-label="More options"
              renderButton={({ ariaAttributes }) => (
                <Button
                  className="sage-copilot-sidebar__header-menu-button"
                  buttonType="tertiary"
                  size="small"
                  iconType="ellipsis_vertical"
                  aria-label="More options"
                  isWhite
                  {...ariaAttributes}
                />
              )}
            >
              <ActionPopoverItem onClick={chat.clearChat}>
                Clear chat
              </ActionPopoverItem>
              <ActionPopoverItem onClick={chat.openGettingStarted}>
                Learn more
              </ActionPopoverItem>
              <ActionPopoverItem
                onClick={() => {
                  chat.setChatPosition((prev) => (prev === "left" ? "right" : "left"));
                }}
              >
                {chat.chatPosition === "left"
                  ? "Move chat to right (experimental)"
                  : "Move chat to left (default)"}
              </ActionPopoverItem>
            </ActionPopover>
          </Box>
        </Box>
      }
      headerVariant="dark"
      headerPadding={{ py: 2, px: 3 }}
    >
      <div className="sage-copilot-chat-shell">
        <div className="sage-copilot-chat-backdrop" />
        <div
          data-copilot-chat-row
          style={{
            display: "flex",
            flexDirection: chat.chatPosition === "left" ? "row" : "row-reverse",
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            width: "100%",
            position: "relative",
          }}
        >
          {(!(chat.canvasOpen && chat.isMobile) && !chat.isFullScreen) ||
          keepChatVisibleForEmailDraft ? (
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
              onSend={chat.handleSend}
              onChatScroll={chat.handleChatScroll}
              onOpenCanvas={
                COPILOT_CANVAS_ENABLED
                  ? chat.openCanvasForMessage
                  : (messageIndex) => {
                      // Canvases off: only daily briefing has a page-level Open target.
                      if (chat.messages[messageIndex]?.businessHealth) {
                        chat.openCanvasForMessage(messageIndex);
                      }
                    }
              }
              chatScenario={chat.chatScenario}
              quickPickOpen={chat.quickPickOpen}
              activeQuickPick={chat.activeQuickPick}
              isComposerInert={chat.isComposerInert}
              onQuickPickExchange={chat.handleQuickPickExchange}
              onPaymentReminderAction={chat.recordPaymentReminderAction}
              composerPills={composerPills}
              onRemoveComposerPill={chat.removeComposerPill}
              composerPillsPlacement={
                chat.selectedBankTransactionContexts.length > 0
                || chat.attachedComposerPills.length > 0
                  ? "cards"
                  : "drawer"
              }
              preserveContextCardHeight={
                chat.selectedBankTransactionContexts.length > 0
                || chat.attachedComposerPills.length > 0
              }
              focusAtEndRequest={chat.focusComposerRequest}
              onFileSelect={chat.handleComposerFileSelect}
              chatColumnWidthPx={chat.chatColumnWidthPx}
              selectedVatTreatment={chat.selectedVatTreatment}
              invoiceTemplateLayout={chat.invoiceTemplateLayout}
              invoiceTemplateAccentHex={chat.invoiceTemplateAccentHex}
              onInvoiceTemplateLayoutChange={chat.setInvoiceTemplateLayout}
              onInvoiceTemplateAccentHexChange={chat.setInvoiceTemplateAccentHex}
              onUndoLastUserTurn={chat.undoLastUserTurn}
              onOpenHelpArticle={setHelpArticleUrl}
            />
          ) : null}

          {COPILOT_CANVAS_ENABLED && chat.openCanvasIndex === "getting-started" && (
            <CopilotGettingStartedCanvas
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
          )}

          {showInvoiceCanvas && dataMessage && (
            <CopilotInvoiceCanvas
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
          )}

          {showVatReturnCanvas && dataMessage && (
            <CopilotVatReturnCanvas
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
          )}

          {showBusinessHealthCanvas && dataMessage && (
            <CopilotBusinessHealthCanvas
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
          )}

          {showBankReviewCanvas && dataMessage && (
            <CopilotBankReviewCanvas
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
          )}

          {showDataCanvas && dataMessage && (
            <CopilotDataCanvas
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
          )}

          {showInvoiceTemplateCanvas && dataMessage && (
            <CopilotInvoiceTemplateCanvas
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
          )}
          {helpArticleUrl ? (
            <div className="sage-copilot-help-article__overlay">
              <CopilotHelpArticle
                url={helpArticleUrl}
                onBackToCopilot={() => setHelpArticleUrl(null)}
                onContactSupport={() => {
                  setHelpArticleUrl(null);
                  window.dispatchEvent(new CustomEvent("sage:open-help-support", {
                    detail: { view: "chat", articleUrl: helpArticleUrl },
                  }));
                }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </Sidebar>
  );
}
