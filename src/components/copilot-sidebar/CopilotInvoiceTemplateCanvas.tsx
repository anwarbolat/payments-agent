import Box from "carbon-react/lib/components/box";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Typography from "carbon-react/lib/components/typography";
import { type CSSProperties } from "react";
import {
  ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE,
  ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
  ROSE_AND_RYE_WEBSITE_SOURCE,
} from "../../data/companiesHouseData";
import {
  DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  DEFAULT_INVOICE_TEMPLATE_LAYOUT,
  type InvoiceTemplateLayoutId,
} from "../../data/invoiceTemplateThemes";
import { resolveInvoiceAccessiblePalette } from "../../utils/invoiceTemplateContrast";
import { getLogoKitUrl } from "../../utils/logoKit";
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
  const company = ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE;
  const bank = ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT;
  const palette = resolveInvoiceAccessiblePalette(accentHex, selectedLayout);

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
              <article
                className={`invoice-template-preview invoice-template-preview--layout-${selectedLayout}`}
                aria-label="Personalised invoice template preview"
                id={`invoice-template-layout-${selectedLayout}`}
                style={
                  {
                    "--invoice-template-accent": palette.accent,
                    "--invoice-template-surface": palette.surface,
                    "--invoice-template-ink": palette.ink,
                    "--invoice-template-muted-ink": palette.mutedInk,
                    "--invoice-template-rule": palette.rule,
                    "--invoice-template-wash": palette.wash,
                  } as CSSProperties
                }
              >
                <header className="invoice-template-preview__header">
                  <div className="invoice-template-preview__brand">
                    <img
                      className="invoice-template-preview__logo"
                      src={getLogoKitUrl(ROSE_AND_RYE_WEBSITE_SOURCE.logoDomain) ?? undefined}
                      alt="Rose and Rye Bakery"
                    />
                  </div>
                  <div className="invoice-template-preview__supplier">
                    <Typography variant="strong" as="p" m={0}>
                      {company.name}
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      hello@roseryebakery.co.uk
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      www.roseryebakery.co.uk
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      +44 1904 555 214
                    </Typography>
                  </div>
                </header>

                <div className="invoice-template-preview__title-row">
                  <Typography variant="h1" as="h3" m={0}>
                    Invoice
                  </Typography>
                </div>

                <section
                  className="invoice-template-preview__details"
                  aria-label="Invoice details"
                >
                  <div>
                    <Typography variant="strong" as="p" m={0}>
                      To: Customer
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      Address line one
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      Address line two
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      Town or city
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      Postcode
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" as="p" m={0}>
                      <strong>Invoice number:</strong> SI-1024
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      <strong>Invoice date:</strong> 26 Aug 2026
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      <strong>Customer reference:</strong> P0123456
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      <strong>Due:</strong> 25 Sep 2026
                    </Typography>
                  </div>
                </section>

                <section
                  className="invoice-template-preview__summary"
                  aria-label="Invoice summary"
                >
                  <Typography variant="strong" as="p" m={0}>
                    Invoice summary
                  </Typography>
                  <Typography variant="small" as="p" m={0}>
                    Fresh bakery wholesale order for café wholesale customers.
                  </Typography>
                </section>

                <section
                  className="invoice-template-preview__items"
                  aria-label="Invoice items"
                >
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Item description</th>
                        <th scope="col">Quantity/hours</th>
                        <th scope="col">Price</th>
                        <th scope="col">Total (£)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Sourdough wholesale tray</td>
                        <td>2</td>
                        <td>45.00</td>
                        <td>90.00</td>
                      </tr>
                      <tr>
                        <td>Same-day delivery</td>
                        <td>1</td>
                        <td>10.00</td>
                        <td>10.00</td>
                      </tr>
                    </tbody>
                  </table>
                </section>

                <section
                  className="invoice-template-preview__payment"
                  aria-label="Payment information"
                >
                  <div>
                    <Typography variant="strong" as="p" m={0}>
                      Payment information
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      Account name: {company.name}
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      Sort code: {bank.sortCode}
                    </Typography>
                    <Typography variant="small" as="p" m={0}>
                      Account number: {bank.accountNumber}
                    </Typography>
                    <Typography
                      variant="small"
                      as="p"
                      m={0}
                      className="invoice-template-preview__payment-note"
                    >
                      Payment due within 30 days of invoice date.
                    </Typography>
                  </div>
                  <div className="invoice-template-preview__totals">
                    <Typography variant="h2" as="p" m={0}>
                      Total £100.00
                    </Typography>
                    <Typography variant="strong" as="p" m={0}>
                      Due 25 Sep 2026
                    </Typography>
                  </div>
                </section>

                <section
                  className="invoice-template-preview__note"
                  aria-label="Invoice note"
                >
                  <Typography variant="strong" as="p" m={0}>
                    Note
                  </Typography>
                  <Typography variant="small" as="p" m={0}>
                    Thank you for supporting Rose &amp; Rye Bakery.
                  </Typography>
                </section>

                <footer className="invoice-template-preview__footer">
                  <Typography variant="strong" as="p" m={0}>
                    {company.name}
                  </Typography>
                  <Typography variant="small" as="p" m={0}>
                    {company.registeredOffice}
                  </Typography>
                </footer>
              </article>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
