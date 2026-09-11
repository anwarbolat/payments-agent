import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import type { CopilotMessage } from "./types";
import { BankReviewFocusCard } from "./BankReviewFocusCard";
import { BankReviewInvoiceMatch } from "./BankReviewInvoiceMatch";
import { BankReviewMatchContextGrid } from "./BankReviewMatchContextGrid";
import { BankReviewTransactionTable } from "./BankReviewTransactionTable";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CanvasPanelHeader } from "./CanvasPanelHeader";
import { CanvasMobileBack } from "./CanvasMobileBack";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";
import {
  formatBankAmount,
  getBankTransactionDisplayCategory,
  getPostedBankTransactions,
} from "../../data/bankAccountsData";
import { downloadCsv } from "../../utils/downloadCsv";

const PROCESSED_TRANSACTIONS_DOWNLOAD_HEADERS = [
  "Merchant",
  "Amount",
  "Date",
  "Match or Create",
  "Contact",
  "Category",
  "VAT rate",
  "Status",
] as const;

type CopilotBankReviewCanvasProps = {
  message: CopilotMessage;
  isMobile: boolean;
  isFullScreen: boolean;
  chatPosition: "left" | "right";
  isCanvasLoading: boolean;
  onBackToChat: () => void;
  onMinimise: () => void;
  onExpand: () => void;
  onHide: () => void;
  /** Canvas selections are sent as chat messages so the review can move on */
  onSendPrompt: (message: string) => void;
  selectedTransactionIds: ReadonlySet<string>;
  onTransactionSelectionChange: (transactionId: string, selected: boolean) => void;
  onVisibleTransactionSelectionChange: (transactionIds: string[], selected: boolean) => void;
  chatColumnWidthPx?: number;
  onChatColumnWidthChange?: (widthPx: number) => void;
};

/**
 * Canvas for the banking review conversation. Each question in the chat has a
 * matching view here: the transaction under discussion, the bank feed lines that
 * back it up, and — for an unexplained receipt — the invoices to tick.
 */
export function CopilotBankReviewCanvas({
  message,
  isMobile,
  isFullScreen,
  chatPosition,
  isCanvasLoading,
  onBackToChat,
  onMinimise,
  onExpand,
  onHide,
  onSendPrompt,
  selectedTransactionIds,
  onTransactionSelectionChange,
  onVisibleTransactionSelectionChange,
  chatColumnWidthPx = CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
  onChatColumnWidthChange,
}: CopilotBankReviewCanvasProps) {
  const bankReview = message.bankReview;
  if (!bankReview) {
    return null;
  }

  const isConfirmedMatch = message.workflowStepId === "bank-review-match-confirmed";
  const showProcessedTransactionsDownload =
    message.workflowStepId === "bank-review-summary" && !bankReview.usePendingTransactions;
  const downloadProcessedTransactions = () => {
    const rows = getPostedBankTransactions().map((transaction) => {
      const processingMode = transaction.defaultProcessingMode
        ?? (transaction.matchingStatus === "Full match" ? "match" : "create");

      return [
        transaction.merchantName,
        formatBankAmount(transaction.amount),
        transaction.date,
        processingMode === "match" ? "Match" : "Create",
        transaction.contact ?? "Not assigned",
        getBankTransactionDisplayCategory(transaction),
        transaction.vatRate ?? "Not set",
        "Posted",
      ];
    });

    downloadCsv(
      "processed-bank-transactions.csv",
      PROCESSED_TRANSACTIONS_DOWNLOAD_HEADERS,
      rows,
    );
  };

  return (
    <div
      className="sage-copilot-invoice-canvas sage-copilot-data-canvas"
      data-mobile={isMobile ? "true" : "false"}
    >
      {!isMobile && !isFullScreen && onChatColumnWidthChange ? (
        <CanvasResizeHandle
          chatColumnWidthPx={chatColumnWidthPx}
          onChatColumnWidthChange={onChatColumnWidthChange}
          edge={chatPosition === "right" ? "right" : "left"}
        />
      ) : null}
      {isMobile ? <CanvasMobileBack onBackToChat={onBackToChat} /> : null}
      <div
        className="sage-copilot-canvas sage-copilot-invoice-canvas__panel"
        data-mobile={isMobile ? "true" : "false"}
        data-fullscreen={isFullScreen ? "true" : "false"}
        data-chat-position={chatPosition}
      >
        {isCanvasLoading ? (
          <Box
            flex="1"
            display="flex"
            alignItems="center"
            justifyContent="center"
            padding="24px"
            role="status"
            aria-live="polite"
          >
            <LoaderSpinner spinnerLabel="Working on it..." size="small" />
          </Box>
        ) : (
          <>
            <CanvasPanelHeader
              title={message.cardTitle ?? message.canvasTitle ?? ""}
              isMobile={isMobile}
              isFullScreen={isFullScreen}
              onMinimise={onMinimise}
              onExpand={onExpand}
              onHide={onHide}
              showDownload={showProcessedTransactionsDownload}
              downloadLabel="Download processed transactions"
              onDownload={downloadProcessedTransactions}
            />
            <div className="sage-copilot-invoice-canvas__body sage-copilot-invoice-canvas__body--full-bleed sage-copilot-data-canvas__body">
              <div className="sage-copilot-data-canvas__content sage-copilot-bank-review">
                {bankReview.summary ? (
                  <Typography
                    className="sage-copilot-bank-review__summary"
                    variant="small"
                    as="p"
                    mb={0}
                  >
                    {bankReview.summary}
                  </Typography>
                ) : null}

                {bankReview.focus ? (
                  <BankReviewFocusCard
                    focus={bankReview.focus}
                    showDetails={message.workflowStepId !== "bank-review-find-matches"}
                  />
                ) : null}

                {bankReview.matchContextItems && bankReview.matchContextItems.length > 0 ? (
                  <BankReviewMatchContextGrid
                    items={bankReview.matchContextItems}
                    selectedIds={selectedTransactionIds}
                    onSelectionChange={onTransactionSelectionChange}
                    variant={isConfirmedMatch ? "confirmed" : "select"}
                    bankTransactionAmount={Math.abs(
                      bankReview.focus?.transaction?.amount
                        ?? Number.parseFloat(
                          (bankReview.focus?.amount ?? "0").replace(/[^0-9.-]/g, ""),
                        ),
                    )}
                  />
                ) : null}

                {!bankReview.matchContextItems?.length
                  && (bankReview.usePostedTransactions
                    || bankReview.usePendingTransactions
                    || (bankReview.matchCandidates
                      && bankReview.matchCandidates.length > 0)
                    || (bankReview.reviewedTransactions
                      && bankReview.reviewedTransactions.length > 0)
                    || (bankReview.transactions && bankReview.transactions.length > 0)) ? (
                  <BankReviewTransactionTable
                    caption={bankReview.transactionsCaption ?? "Transactions"}
                    transactions={bankReview.transactions}
                    reviewedTransactions={bankReview.reviewedTransactions}
                    matchCandidates={bankReview.matchCandidates}
                    usePostedTransactions={bankReview.usePostedTransactions}
                    usePendingTransactions={bankReview.usePendingTransactions}
                    selectedTransactionIds={selectedTransactionIds}
                    onTransactionSelectionChange={onTransactionSelectionChange}
                    onVisibleTransactionSelectionChange={onVisibleTransactionSelectionChange}
                  />
                ) : null}

                {bankReview.invoiceMatch ? (
                  <BankReviewInvoiceMatch
                    match={bankReview.invoiceMatch}
                    onSendPrompt={onSendPrompt}
                  />
                ) : null}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
