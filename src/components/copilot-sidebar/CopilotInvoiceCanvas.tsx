import { useEffect, useRef, useState } from "react";
import Typography from "carbon-react/lib/components/typography";
import type { FileUploadStatusProps } from "carbon-react/lib/components/file-input/__internal__/file-upload-status/file-upload-status.component";
import Divider from "carbon-react/lib/components/divider";
import Pill from "carbon-react/lib/components/pill";
import { InvoiceAttachmentUpload } from "./InvoiceAttachmentUpload";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import Link from "carbon-react/lib/components/link";
import type { CopilotMessage } from "./types";
import { CopilotInvoiceCanvasSkeleton } from "./CopilotInvoiceCanvasSkeleton";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CanvasPanelHeader } from "./CanvasPanelHeader";
import { CanvasMobileBack } from "./CanvasMobileBack";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";
import { InvoiceDocumentInfoSection } from "../invoice-document/InvoiceDocumentInfoSection";
import "./copilot-sidebar.css";
import {
  getStoredInvoiceAttachment,
  INVOICE_ATTACHMENT_MAX_BYTES,
  isAcceptedInvoiceAttachment,
  readFileAsDataUrl,
  removeStoredInvoiceAttachment,
  saveStoredInvoiceAttachment,
  type StoredInvoiceAttachment,
} from "../../utils/invoiceAttachmentStorage";

type InvoiceUploadStatus = FileUploadStatusProps;

type CopilotInvoiceCanvasProps = {
  message: CopilotMessage;
  isMobile: boolean;
  isFullScreen: boolean;
  chatPosition: "left" | "right";
  isCanvasLoading: boolean;
  onBackToChat: () => void;
  onMinimise: () => void;
  onExpand: () => void;
  onHide: () => void;
  chatColumnWidthPx?: number;
  onChatColumnWidthChange?: (widthPx: number) => void;
};

export function CopilotInvoiceCanvas({
  message,
  isMobile,
  isFullScreen,
  chatPosition,
  isCanvasLoading,
  onBackToChat,
  onMinimise,
  onExpand,
  onHide,
  chatColumnWidthPx = CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
  onChatColumnWidthChange,
}: CopilotInvoiceCanvasProps) {
  const invoice = message.invoiceDocument;
  if (!invoice) {
    return null;
  }

  const isQuote = invoice.documentType === "quote";
  const documentNoun = isQuote ? "quote" : "invoice";
  const amountLabel = isQuote ? "Quote total" : "Amount due";
  const billToLabel = isQuote ? "Quote for" : "Bill to";
  // Draft opened from sales invoice Ask Copilot — no PDF download yet
  const showDownload = message.workflowId !== "draft-invoice-si-2851";
  const [uploadStatus, setUploadStatus] = useState<InvoiceUploadStatus | undefined>(undefined);
  const uploadProgressTimerRef = useRef<number | null>(null);

  const clearUploadProgressTimer = () => {
    if (uploadProgressTimerRef.current !== null) {
      window.clearInterval(uploadProgressTimerRef.current);
      uploadProgressTimerRef.current = null;
    }
  };

  const buildCompletedUploadStatus = (
    attachment: StoredInvoiceAttachment,
    status: "completed" | "previously"
  ): InvoiceUploadStatus => ({
    status,
    filename: attachment.filename,
    href: attachment.dataUrl,
    iconType: attachment.mimeType === "application/pdf" ? "file_pdf" : "file_image",
    onAction: () => {
      removeStoredInvoiceAttachment(invoice.invoiceNumber);
      setUploadStatus(undefined);
    },
  });

  useEffect(() => {
    clearUploadProgressTimer();

    const storedAttachment = getStoredInvoiceAttachment(invoice.invoiceNumber);
    if (storedAttachment) {
      setUploadStatus(buildCompletedUploadStatus(storedAttachment, "previously"));
      return;
    }

    setUploadStatus(undefined);
  }, [invoice.invoiceNumber]);

  useEffect(() => () => clearUploadProgressTimer(), []);

  const handleAttachmentChange = (files: FileList) => {
    const file = files[0];
    if (!file) {
      return;
    }

    clearUploadProgressTimer();

    if (!isAcceptedInvoiceAttachment(file)) {
      setUploadStatus({
        status: "error",
        filename: file.name,
        message: "Use a PDF, PNG or JPG file.",
        onAction: () => setUploadStatus(undefined),
      });
      return;
    }

    if (file.size > INVOICE_ATTACHMENT_MAX_BYTES) {
      setUploadStatus({
        status: "error",
        filename: file.name,
        message: "File is too large for this demo (max 2MB).",
        onAction: () => setUploadStatus(undefined),
      });
      return;
    }

    setUploadStatus({
      status: "uploading",
      filename: file.name,
      progress: 0,
      onAction: () => {
        clearUploadProgressTimer();
        setUploadStatus(undefined);
      },
    });

    let progress = 0;
    uploadProgressTimerRef.current = window.setInterval(() => {
      progress = Math.min(progress + 20, 90);
      setUploadStatus({
        status: "uploading",
        filename: file.name,
        progress,
        onAction: () => {
          clearUploadProgressTimer();
          setUploadStatus(undefined);
        },
      });
    }, 120);

    void readFileAsDataUrl(file)
      .then((dataUrl) => {
        clearUploadProgressTimer();

        const attachment: StoredInvoiceAttachment = {
          id: `${invoice.invoiceNumber}-${Date.now()}`,
          filename: file.name,
          mimeType: file.type || "application/octet-stream",
          dataUrl,
          uploadedAt: new Date().toISOString(),
        };

        try {
          saveStoredInvoiceAttachment(invoice.invoiceNumber, attachment);
        } catch {
          setUploadStatus({
            status: "error",
            filename: file.name,
            message: "Could not save file in browser storage. Try a smaller file.",
            onAction: () => setUploadStatus(undefined),
          });
          return;
        }

        setUploadStatus(buildCompletedUploadStatus(attachment, "completed"));
      })
      .catch(() => {
        clearUploadProgressTimer();
        setUploadStatus({
          status: "error",
          filename: file.name,
          message: "Could not read this file. Try again.",
          onAction: () => setUploadStatus(undefined),
        });
      });
  };

  const handleDownload = () => {
    // PROTOTYPE: download action only — replace with real PDF export
  };

  return (
    <div className="sage-copilot-invoice-canvas" data-mobile={isMobile ? "true" : "false"}>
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
          <CopilotInvoiceCanvasSkeleton />
        ) : (
          <>
            <CanvasPanelHeader
              title={message.canvasTitle ?? ""}
              isMobile={isMobile}
              isFullScreen={isFullScreen}
              onMinimise={onMinimise}
              onExpand={onExpand}
              onHide={onHide}
              showDownload={showDownload}
              downloadLabel={`Download ${documentNoun}`}
              onDownload={handleDownload}
              titleAdornment={
                invoice.sentStatus ? (
                  <Pill
                    data-role="invoice-status-pill"
                    pillRole="status"
                    size="S"
                    colorVariant="neutral"
                    fill
                  >
                    {invoice.sentStatus}
                  </Pill>
                ) : null
              }
            />
            <div className="sage-copilot-invoice-canvas__body">
              <article
                className="sage-copilot-invoice-document"
                aria-label={`${isQuote ? "Quote" : "Invoice"} ${invoice.invoiceNumber}`}
              >
                <header className="sage-copilot-invoice-document__hero">
                  <div className="sage-copilot-invoice-document__issuer">
                    <Typography
                      variant="h3"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__company-name"
                    >
                      {invoice.from.name}
                    </Typography>
                    {invoice.from.addressLines.length > 0 ? (
                      <Typography
                        variant="small"
                        as="p"
                        margin={0}
                        className="sage-copilot-invoice-document__muted sage-copilot-invoice-document__issuer-details"
                      >
                        {invoice.from.addressLines.join(", ")}
                      </Typography>
                    ) : null}
                    {invoice.from.email ? (
                      <Typography
                        variant="small"
                        as="p"
                        margin={0}
                        className="sage-copilot-invoice-document__muted"
                      >
                        <Link
                          href={`mailto:${invoice.from.email}`}
                          ariaLabel={`Email ${invoice.from.email}`}
                        >
                          {invoice.from.email}
                        </Link>
                      </Typography>
                    ) : null}
                  </div>
                  <div className="sage-copilot-invoice-document__amount-due">
                    <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__label">
                      {amountLabel}
                    </Typography>
                    <Typography variant="h3" as="p" margin={0} className="sage-copilot-invoice-document__amount">
                      {invoice.total}
                    </Typography>
                    <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
                      {isQuote ? `Valid until ${invoice.dueDate}` : `Due ${invoice.dueDate}`}
                    </Typography>
                  </div>
                </header>

                <InvoiceDocumentInfoSection invoice={invoice} billToLabel={billToLabel} />

                <section className="sage-copilot-invoice-document__lines" aria-label="Line items">
                  <div className="sage-copilot-invoice-document__lines-block">
                    <FlatTable
                      caption={`Line items for ${documentNoun} ${invoice.invoiceNumber}`}
                      colorTheme="transparent-base"
                      size="medium"
                    >
                      <FlatTableHead>
                        <FlatTableRow>
                          <FlatTableHeader>Description</FlatTableHeader>
                          <FlatTableHeader>Qty</FlatTableHeader>
                          <FlatTableHeader>Unit price</FlatTableHeader>
                          <FlatTableHeader>VAT</FlatTableHeader>
                          <FlatTableHeader>Net amount</FlatTableHeader>
                        </FlatTableRow>
                      </FlatTableHead>
                      <FlatTableBody>
                        {invoice.lineItems.map((line) => (
                          <FlatTableRow key={`${line.description}-${line.amount}`}>
                            <FlatTableCell>{line.description}</FlatTableCell>
                            <FlatTableCell>{line.quantity}</FlatTableCell>
                            <FlatTableCell>{line.unitPrice}</FlatTableCell>
                            <FlatTableCell>
                              <div className="sage-copilot-invoice-document__line-vat">
                                {line.vatAmount}{" "}
                                <span className="sage-copilot-invoice-document__muted">({line.vatRate})</span>
                              </div>
                            </FlatTableCell>
                            <FlatTableCell>{line.amount}</FlatTableCell>
                          </FlatTableRow>
                        ))}
                      </FlatTableBody>
                    </FlatTable>
                    <div className="sage-copilot-invoice-document__totals-row">
                      <div className="sage-copilot-invoice-document__upload">
                        <InvoiceAttachmentUpload
                          id={`invoice-attachment-${invoice.invoiceNumber}`}
                          label="Attach files"
                          inputHint="PDF, PNG or JPG up to 2MB"
                          buttonText="Select file"
                          dragAndDropText="or drag and drop your file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          uploadStatus={uploadStatus}
                          onChange={handleAttachmentChange}
                        />
                      </div>
                      <div className="sage-copilot-invoice-document__totals">
                        <div className="sage-copilot-invoice-document__totals-panel">
                          <section aria-label={`${isQuote ? "Quote" : "Invoice"} totals`}>
                            <dl className="sage-copilot-invoice-document__totals-list">
                                <div>
                                  <dt>Subtotal</dt>
                                  <dd>{invoice.subtotal}</dd>
                                </div>
                                {invoice.deliveryFee ? (
                                  <div>
                                    <dt>Delivery fee</dt>
                                    <dd>{invoice.deliveryFee}</dd>
                                  </div>
                                ) : null}
                                {invoice.discountAmount ? (
                                  <div>
                                    <dt>{invoice.discountLabel ?? "Discount"}</dt>
                                    <dd>{invoice.discountAmount}</dd>
                                  </div>
                                ) : null}
                                <div>
                                  <dt>VAT ({invoice.vatRate})</dt>
                                  <dd>{invoice.vatAmount}</dd>
                                </div>
                                <div className="sage-copilot-invoice-document__total-row">
                                  <dt>Total</dt>
                                  <dd>{invoice.total}</dd>
                                </div>
                              </dl>
                            </section>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {invoice.notes ? (
                  <>
                    <Divider variant="typical" mt={0} mb={0} />
                    <footer className="sage-copilot-invoice-document__footer">
                      <section className="sage-copilot-invoice-document__notes" aria-label="Notes">
                        <Typography variant="b" as="p" margin={0} className="sage-copilot-invoice-document__label">
                          Notes
                        </Typography>
                        <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
                          {invoice.notes}
                        </Typography>
                      </section>
                    </footer>
                  </>
                ) : null}
              </article>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
