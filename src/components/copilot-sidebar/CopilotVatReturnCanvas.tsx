import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Divider from "carbon-react/lib/components/divider";
import { IconChevronLeft, IconDownload, IconArrowsMaximize, IconArrowsMinimize, IconLayoutSidebarRightCollapse } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import type { CopilotMessage } from "./types";
import { CopilotVatReturnCanvasSkeleton } from "./CopilotVatReturnCanvasSkeleton";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";

const CANVAS_ACTION_ICON_SIZE = 16;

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
}: CopilotVatReturnCanvasProps) {
  const vatReturn = message.vatReturn;
  if (!vatReturn) {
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
      {isMobile ? (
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
      ) : null}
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
            <div className="sage-copilot-invoice-canvas__header">
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h2" as="h2" margin={0}>
                  {message.canvasTitle}
                </Typography>
                {!isMobile ? (
                  <Box display="flex" gap="8px">
                    <ButtonNext
                      variant="default"
                      variantType="secondary"
                      size="small"
                      onClick={handleDownload}
                      aria-label="Download VAT return"
                    >
                      Download
                      <ShellIcon icon={IconDownload} size={CANVAS_ACTION_ICON_SIZE} />
                    </ButtonNext>
                    {isFullScreen ? (
                      <ButtonNext
                        variant="default"
                        variantType="subtle"
                        size="small"
                        aria-label="Minimise canvas"
                        onClick={onMinimise}
                      >
                        <ShellIcon icon={IconArrowsMinimize} size={CANVAS_ACTION_ICON_SIZE} />
                      </ButtonNext>
                    ) : (
                      <ButtonNext
                        variant="default"
                        variantType="subtle"
                        size="small"
                        aria-label="Expand canvas to full screen"
                        onClick={onExpand}
                      >
                        <ShellIcon icon={IconArrowsMaximize} size={CANVAS_ACTION_ICON_SIZE} />
                      </ButtonNext>
                    )}
                    <ButtonNext
                      variant="default"
                      variantType="subtle"
                      size="small"
                      onClick={onHide}
                      aria-label="Hide canvas"
                    >
                      <ShellIcon icon={IconLayoutSidebarRightCollapse} size={CANVAS_ACTION_ICON_SIZE} />
                    </ButtonNext>
                  </Box>
                ) : null}
              </Box>
            </div>

            <div className="sage-copilot-invoice-canvas__body sage-copilot-invoice-canvas__body--full-bleed">
              <article
                className="sage-copilot-invoice-document sage-copilot-vat-return"
                aria-label={`VAT return for ${vatReturn.periodLabelLong}`}
              >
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
                    <Typography variant="b" as="h3" margin={0}>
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
            </div>
          </>
        )}
      </div>
    </div>
  );
}
