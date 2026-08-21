import Typography from "carbon-react/lib/components/typography";
import Divider from "carbon-react/lib/components/divider";
import type { CopilotMessage } from "./types";
import { CopilotVatReturnCanvasSkeleton } from "./CopilotVatReturnCanvasSkeleton";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CanvasPanelHeader } from "./CanvasPanelHeader";
import { CanvasMobileBack } from "./CanvasMobileBack";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";
import { OutstandingVatActionsCanvasContent } from "./OutstandingVatActionsCanvasContent";
import { VatSchemeComparisonCanvasContent } from "./VatSchemeComparisonCanvasContent";

type CopilotVatReturnCanvasProps = {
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
  selectedVatTreatment?: string;
  onVatTreatmentChange?: (value: string) => void;
};

/**
 * Canvas showing a UK VAT return (VAT100) nine-box layout.
 * Layout mirrors the sales invoice canvas — full-bleed document in the canvas body.
 */
export function CopilotVatReturnCanvas({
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
  selectedVatTreatment = "",
  onVatTreatmentChange = () => undefined,
}: CopilotVatReturnCanvasProps) {
  const vatReturn = message.vatReturn;
  const outstandingVatActions = message.outstandingVatActions;
  const schemeComparison = message.schemeComparison;
  if (!vatReturn && !outstandingVatActions && !schemeComparison) {
    return null;
  }

  const handleDownload = () => {
    // PROTOTYPE: download action only — replace with real PDF export
  };

  return (
    <div className="sage-copilot-invoice-canvas sage-copilot-vat-canvas" data-mobile={isMobile ? "true" : "false"}>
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
          <CopilotVatReturnCanvasSkeleton />
        ) : (
          <>
            <CanvasPanelHeader
              title={message.canvasTitle ?? ""}
              isMobile={isMobile}
              isFullScreen={isFullScreen}
              onMinimise={onMinimise}
              onExpand={onExpand}
              onHide={onHide}
              showDownload
              downloadLabel={
                schemeComparison
                  ? "Download VAT scheme comparison"
                  : outstandingVatActions
                    ? "Download VAT action details"
                    : "Download VAT return"
              }
              onDownload={handleDownload}
            />

            <div className="sage-copilot-invoice-canvas__body sage-copilot-invoice-canvas__body--full-bleed sage-copilot-vat-actions-canvas__body">
              {outstandingVatActions ? (
                <OutstandingVatActionsCanvasContent
                  action={outstandingVatActions}
                  selectedVatTreatment={selectedVatTreatment}
                  onVatTreatmentChange={onVatTreatmentChange}
                  vatTreatmentSuggestion={message.suggestedVatTreatment}
                />
              ) : schemeComparison ? (
                <VatSchemeComparisonCanvasContent comparison={schemeComparison} />
              ) : vatReturn ? (
                <article
                className="sage-copilot-invoice-document sage-copilot-vat-canvas__content sage-copilot-vat-return"
                aria-label={`VAT return for ${vatReturn.periodLabelLong}`}
              >
                <Typography
                  className="sage-copilot-vat-canvas__intro"
                  variant="small"
                  as="p"
                  margin={0}
                >
                  Review the nine VAT boxes and submission total before sending this return to HMRC.
                </Typography>

                <header className="sage-copilot-invoice-document__hero">
                  <div className="sage-copilot-invoice-document__issuer">
                    <Typography
                      variant="small"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__eyebrow"
                    >
                      VAT return
                    </Typography>
                    <Typography
                      variant="h3"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__company-name"
                    >
                      {vatReturn.businessName}
                    </Typography>
                    <Typography
                      variant="small"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__muted"
                    >
                      {vatReturn.vrn}
                    </Typography>
                  </div>

                  <div className="sage-copilot-invoice-document__summary">
                    <div className="sage-copilot-invoice-document__amount-due">
                      <Typography
                        variant="small"
                        as="p"
                        margin={0}
                        className="sage-copilot-invoice-document__label"
                      >
                        Net VAT to pay
                      </Typography>
                      <Typography
                        variant="h2"
                        as="p"
                        margin={0}
                        className="sage-copilot-invoice-document__amount"
                      >
                        {vatReturn.netVatDue}
                      </Typography>
                      <Typography
                        variant="small"
                        as="p"
                        margin={0}
                        className="sage-copilot-invoice-document__muted"
                      >
                        Due {vatReturn.dueDate}
                      </Typography>
                    </div>
                  </div>
                </header>

                <section className="sage-copilot-vat-return__boxes-section" aria-label="VAT boxes 1 to 9">
                  <div className="sage-copilot-vat-return__boxes-header">
                    <Typography
                      className="sage-copilot-vat-return__section-title"
                      variant="h3"
                      as="h3"
                      margin={0}
                    >
                      Boxes 1 to 9
                    </Typography>
                    <Typography
                      variant="small"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__muted"
                    >
                      Figures prepared for HMRC submission
                    </Typography>
                  </div>

                  <ol className="sage-copilot-vat-return__boxes">
                    {vatReturn.boxes.map((box) => (
                      <li key={box.box} className="sage-copilot-vat-return__box">
                        <span className="sage-copilot-vat-return__box-number" aria-hidden="true">
                          {box.box}
                        </span>
                        <div className="sage-copilot-vat-return__box-copy">
                          <Typography
                            variant="p"
                            as="p"
                            margin={0}
                            className="sage-copilot-vat-return__box-label"
                          >
                            <span className="sage-copilot-vat-return__sr-only">Box {box.box}. </span>
                            {box.label}
                          </Typography>
                        </div>
                        <Typography
                          variant="b"
                          as="p"
                          margin={0}
                          className="sage-copilot-vat-return__box-amount"
                        >
                          {box.amount}
                        </Typography>
                      </li>
                    ))}
                  </ol>
                </section>

                <Divider variant="typical" mt={0} mb={0} />

                <footer className="sage-copilot-invoice-document__footer">
                  <section className="sage-copilot-invoice-document__notes" aria-label="Submission note">
                    <Typography
                      variant="b"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__label"
                    >
                      Submission
                    </Typography>
                    <Typography
                      variant="small"
                      as="p"
                      margin={0}
                      className="sage-copilot-invoice-document__muted"
                    >
                      Net VAT of {vatReturn.netVatDue} is due to HMRC by {vatReturn.dueDate}. Submit
                      once the business owner has approved these figures.
                    </Typography>
                  </section>
                </footer>
                </article>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
