import ButtonNext from "carbon-react/lib/components/button/__next__";
import ListPageStatusControl from "../list-page/ListPageStatusControl";
import { InvoiceColourPalette } from "../invoices/InvoiceColourPalette";
import {
  INVOICE_TEMPLATE_LAYOUT_OPTIONS,
  WELCOME_INVOICE_STYLE_ACTIONS,
  type InvoiceTemplateLayoutId,
} from "../../data/invoiceTemplateThemes";
import "../list-page/list-page.css";
import "./copilot-invoice-template.css";

type InvoiceTemplateStyleControlsProps = {
  mode?: "themes" | "palette";
  selectedLayout: InvoiceTemplateLayoutId;
  accentHex: string;
  onLayoutChange: (layout: InvoiceTemplateLayoutId) => void;
  onAccentHexChange: (hex: string) => void;
  onSend: (messageOverride?: string) => void;
};

/**
 * Chat-side theme tabs + style actions for the welcome invoice canvas.
 * Colour palette is ported from ai-accounting-onboarding-4, with a custom
 * native colour picker in place of the final preset swatch.
 */
export function InvoiceTemplateStyleControls({
  mode = "themes",
  selectedLayout,
  accentHex,
  onLayoutChange,
  onAccentHexChange,
  onSend,
}: InvoiceTemplateStyleControlsProps) {
  if (mode === "palette") {
    return (
      <div className="invoice-template-style-controls">
        <InvoiceColourPalette
          accentHex={accentHex}
          onAccentHexChange={onAccentHexChange}
        />
        <div
          className="sage-copilot-invoice-follow-up-actions invoice-template-style-controls__actions"
          role="group"
          aria-label="Confirm invoice colour"
        >
          <ButtonNext
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            type="button"
            onClick={() => onSend(WELCOME_INVOICE_STYLE_ACTIONS[0])}
            aria-label={WELCOME_INVOICE_STYLE_ACTIONS[0]}
          >
            {WELCOME_INVOICE_STYLE_ACTIONS[0]}
          </ButtonNext>
        </div>
      </div>
    );
  }

  return (
    <div className="invoice-template-style-controls">
      <div className="invoice-template-style-controls__tabs list-page__tabs-bar">
        <ListPageStatusControl
          activeId={selectedLayout}
          ariaLabel="Suggested invoice themes"
          onChange={onLayoutChange}
          options={INVOICE_TEMPLATE_LAYOUT_OPTIONS}
        />
      </div>

      <div
        className="sage-copilot-invoice-follow-up-actions invoice-template-style-controls__actions"
        role="group"
        aria-label="Invoice style actions"
      >
        <ButtonNext
          variant="default"
          variantType="secondary"
          size="small"
          className="sage-copilot-follow-up-action"
          type="button"
          onClick={() => onSend(WELCOME_INVOICE_STYLE_ACTIONS[0])}
          aria-label={WELCOME_INVOICE_STYLE_ACTIONS[0]}
        >
          {WELCOME_INVOICE_STYLE_ACTIONS[0]}
        </ButtonNext>
        <ButtonNext
          variant="default"
          variantType="secondary"
          size="small"
          className="sage-copilot-follow-up-action"
          type="button"
          onClick={() => onSend(WELCOME_INVOICE_STYLE_ACTIONS[1])}
          aria-label={WELCOME_INVOICE_STYLE_ACTIONS[1]}
        >
          {WELCOME_INVOICE_STYLE_ACTIONS[1]}
        </ButtonNext>
      </div>
    </div>
  );
}
