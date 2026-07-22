import { useEffect, useRef, useState } from "react";
import {
  IconChevronLeft,
  IconDownload,
  IconArrowsMaximize,
  IconArrowsMinimize,
  IconLayoutSidebarRightCollapse,
} from "@tabler/icons-react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import type { FileUploadStatusProps } from "carbon-react/lib/components/file-input/__internal__/file-upload-status/file-upload-status.component";
import Divider from "carbon-react/lib/components/divider";
import Pill from "carbon-react/lib/components/pill";
import { InvoiceAttachmentUpload } from "./InvoiceAttachmentUpload";
import { Tile, TileContent } from "carbon-react/lib/components/tile";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import Link from "carbon-react/lib/components/link";
import type { CopilotMessage, InvoiceDocument } from "./types";
import { CopilotInvoiceCanvasSkeleton } from "./CopilotInvoiceCanvasSkeleton";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";
import ShellIcon from "../product-shell/ShellIcon";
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

const CANVAS_ACTION_ICON_SIZE = 16;

type InvoiceParty = InvoiceDocument["billTo"];

type InvoicePartyBlockProps = {
  label: string;
  party: InvoiceParty;
};

function InvoiceEmailLink({ email }: { email: string }) {
  return (
    <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
      <Link href={`mailto:${email}`} ariaLabel={`Email ${email}`}>
        {email}
      </Link>
    </Typography>
  );
}

function InvoicePartyBlock({ label, party }: InvoicePartyBlockProps) {
  return (
    <div className="sage-copilot-invoice-document__party-content">
      <Typography variant="b" as="p" margin={0} className="sage-copilot-invoice-document__label">
        {label}
      </Typography>
      <Typography variant="p" as="p" margin={0} className="sage-copilot-invoice-document__party-name">
        {party.name}
      </Typography>
      {party.addressLines.map((line) => (
        <Typography key={line} variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
          {line}
        </Typography>
      ))}
      {party.email ? <InvoiceEmailLink email={party.email} /> : null}
    </div>
  );
}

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
  const dueFactLabel = isQuote ? "Valid until" : "Due date";
  const billToLabel = isQuote ? "Quote for" : "Bill to";
  const paymentTerms =
    invoice.paymentTermsLabel ?? (isQuote ? "Valid until Friday" : "14 days");
  const deliverTo = invoice.deliverTo ?? invoice.billTo;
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
      {isMobile && (
        <div className="sage-copilot-invoice-canvas__mobile-back">
          <ButtonNext
            variant="default"
            variantType="subtle"
            size="small"
            onClick={onBackToChat}
            aria-label="Back to chat"
          >
            <ShellIcon icon={IconChevronLeft} size={CANVAS_ACTION_ICON_SIZE} />
            Back to chat
          </ButtonNext>
        </div>
      )}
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
            <div className="sage-copilot-invoice-canvas__header">
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center" gap="8px" minWidth="0">
                  <Typography variant="h2" as="h2" margin={0}>
                    {message.canvasTitle}
                  </Typography>
                  {invoice.sentStatus ? (
                    <Pill
                      className="sage-copilot-invoice-canvas__status-pill"
                      pillRole="status"
                      size="S"
                    >
                      {invoice.sentStatus}
                    </Pill>
                  ) : null}
                </Box>
                {!isMobile && (
                  <Box display="flex" gap="8px">
                    {isFullScreen ? (
                      <>
                        {showDownload ? (
                          <ButtonNext
                            variant="default"
                            variantType="secondary"
                            size="small"
                            onClick={handleDownload}
                            aria-label={`Download ${documentNoun}`}
                          >
                            Download
                            <ShellIcon icon={IconDownload} size={CANVAS_ACTION_ICON_SIZE} />
                          </ButtonNext>
                        ) : null}
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          aria-label="Minimise canvas"
                          onClick={onMinimise}
                        >
                          <ShellIcon icon={IconArrowsMinimize} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          onClick={onHide}
                          aria-label="Hide canvas"
                        >
                          <ShellIcon icon={IconLayoutSidebarRightCollapse} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                      </>
                    ) : (
                      <>
                        {showDownload ? (
                          <ButtonNext
                            variant="default"
                            variantType="secondary"
                            size="small"
                            onClick={handleDownload}
                            aria-label={`Download ${documentNoun}`}
                          >
                            Download
                            <ShellIcon icon={IconDownload} size={CANVAS_ACTION_ICON_SIZE} />
                          </ButtonNext>
                        ) : null}
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          aria-label="Expand canvas to full screen"
                          onClick={onExpand}
                        >
                          <ShellIcon icon={IconArrowsMaximize} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                        <ButtonNext
                          variant="default"
                          variantType="subtle"
                          size="small"
                          onClick={onHide}
                          aria-label="Hide canvas"
                        >
                          <ShellIcon icon={IconLayoutSidebarRightCollapse} size={CANVAS_ACTION_ICON_SIZE} />
                        </ButtonNext>
                      </>
                    )}
                  </Box>
                )}
              </Box>
            </div>
            <div className="sage-copilot-invoice-canvas__body">
              <article
                className="sage-copilot-invoice-document"
                aria-label={`${isQuote ? "Quote" : "Invoice"} ${invoice.invoiceNumber}`}
              >
                <header className="sage-copilot-invoice-document__hero">
                  <div className="sage-copilot-invoice-document__issuer">
                    <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__eyebrow">
                      From
                    </Typography>
                    <Typography
                      variant="h3"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__company-name"
                    >
                      {invoice.from.name}
                    </Typography>
                    {invoice.from.addressLines.map((line) => (
                      <Typography
                        key={line}
                        variant="small"
                        as="p"
                        margin={0}
                        className="sage-copilot-invoice-document__muted"
                      >
                        {line}
                      </Typography>
                    ))}
                    {invoice.from.email ? <InvoiceEmailLink email={invoice.from.email} /> : null}
                  </div>

                  <div className="sage-copilot-invoice-document__summary">
                    <div className="sage-copilot-invoice-document__amount-due">
                      <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__label">
                        {amountLabel}
                      </Typography>
                      <Typography variant="h2" as="p" margin={0} className="sage-copilot-invoice-document__amount">
                        {invoice.total}
                      </Typography>
                      <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
                        {isQuote ? `Valid until ${invoice.dueDate}` : `Due ${invoice.dueDate}`}
                      </Typography>
                    </div>
                  </div>
                </header>

                <section
                  className="sage-copilot-invoice-document__info"
                  aria-label={`${isQuote ? "Quote" : "Invoice"} details`}
                >
                  <Tile variant="grey" roundness="large" orientation="horizontal" width="100%">
                    <TileContent width="50%">
                      <InvoicePartyBlock label={billToLabel} party={invoice.billTo} />
                    </TileContent>
                    <TileContent width="50%">
                      <InvoicePartyBlock
                        label={isQuote ? "Event at" : "Deliver to"}
                        party={deliverTo}
                      />
                    </TileContent>
                  </Tile>

                  <dl className="sage-copilot-invoice-document__facts">
                    <div className="sage-copilot-invoice-document__fact">
                      <dt>Issue date</dt>
                      <dd>{invoice.issueDate}</dd>
                    </div>
                    <div className="sage-copilot-invoice-document__fact">
                      <dt>{dueFactLabel}</dt>
                      <dd>{invoice.dueDate}</dd>
                    </div>
                    <div className="sage-copilot-invoice-document__fact">
                      <dt>{isQuote ? "Validity" : "Payment terms"}</dt>
                      <dd>{paymentTerms}</dd>
                    </div>
                  </dl>
                </section>

                <section className="sage-copilot-invoice-document__lines" aria-label="Line items">
                  <div className="sage-copilot-invoice-document__lines-block">
                    <FlatTable
                      caption={`Line items for ${documentNoun} ${invoice.invoiceNumber}`}
                      colorTheme="light"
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
                                <span className="sage-copilot-invoice-document__muted">{line.vatRate}</span>
                                <span>{line.vatAmount}</span>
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
                        <Tile variant="grey" roundness="large" width="100%">
                          <TileContent width="100%">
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
                          </TileContent>
                        </Tile>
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
