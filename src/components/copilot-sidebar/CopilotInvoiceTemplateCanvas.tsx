import Box from "carbon-react/lib/components/box";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import InvoiceTemplatePreview from "../invoices/InvoiceTemplatePreview";
import {
  DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  DEFAULT_INVOICE_TEMPLATE_LAYOUT,
  type InvoiceTemplateLayoutId,
} from "../../data/invoiceTemplateThemes";
import type { CopilotMessage } from "./types";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CanvasPanelHeader } from "./CanvasPanelHeader";
import { CanvasMobileBack } from "./CanvasMobileBack";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";
import "./copilot-invoice-template.css";

type CopilotInvoiceTemplateCanvasProps = {
  message: CopilotMessage;
  accentHex?: string;
  selectedLayout?: InvoiceTemplateLayoutId;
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
 * PROTOTYPE: personalised invoice template preview ported from
 * ai-accounting-onboarding-4 (`/onboarding/copilot?task=invoice`).
 * Company details adapted to Rose & Rye for the welcome journey.
 */
export function CopilotInvoiceTemplateCanvas({
  message,
  accentHex = DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  selectedLayout = DEFAULT_INVOICE_TEMPLATE_LAYOUT,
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
}: CopilotInvoiceTemplateCanvasProps) {
  return (
    <div
      className="sage-copilot-invoice-canvas sage-copilot-invoice-template-canvas"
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
              title={message.canvasTitle ?? "Here is a preview of your invoice"}
              isMobile={isMobile}
              isFullScreen={isFullScreen}
              onMinimise={onMinimise}
              onExpand={onExpand}
              onHide={onHide}
            />
            <div
              className="sage-copilot-invoice-canvas__body invoice-template-canvas"
              aria-busy={false}
            >
              <InvoiceTemplatePreview
                layout={selectedLayout}
                accentHex={accentHex}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
