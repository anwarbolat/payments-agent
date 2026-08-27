import { useRef } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Icon from "carbon-react/lib/components/icon";
import ListPageStatusControl from "../list-page/ListPageStatusControl";
import {
  findInvoiceTemplateThemeByHex,
  INVOICE_TEMPLATE_LAYOUT_OPTIONS,
  INVOICE_TEMPLATE_THEME_OPTIONS,
  WELCOME_INVOICE_STYLE_ACTIONS,
  type InvoiceTemplateLayoutId,
} from "../../data/invoiceTemplateThemes";
import { normaliseHex } from "../../utils/invoiceTemplateContrast";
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

function InvoiceColourPalette({
  accentHex,
  onAccentHexChange,
}: {
  accentHex: string;
  onAccentHexChange: (hex: string) => void;
}) {
  const customColourInputRef = useRef<HTMLInputElement>(null);
  const normalisedAccent = normaliseHex(accentHex) ?? accentHex;
  const matchedPreset = findInvoiceTemplateThemeByHex(normalisedAccent);
  const isCustomSelected = matchedPreset == null;

  return (
    <div
      id="invoice-template-colour-controls"
      className="invoice-template-editor-message__controls"
    >
      <div
        className="invoice-template-editor-message__palette"
        role="group"
        aria-label="Invoice colour theme"
      >
        {INVOICE_TEMPLATE_THEME_OPTIONS.map((option) => (
          <ButtonNext
            noWrap
            key={option.id}
            className={`invoice-template-editor-message__swatch invoice-template-editor-message__swatch--${option.id}${
              matchedPreset?.id === option.id
                ? " invoice-template-editor-message__swatch--selected"
                : ""
            }`}
            variant="default"
            variantType="subtle"
            size="small"
            type="button"
            aria-label={`Use ${option.label}`}
            aria-pressed={matchedPreset?.id === option.id}
            onClick={() => onAccentHexChange(option.displayValue)}
          >
            <span aria-hidden />
          </ButtonNext>
        ))}

        <ButtonNext
          noWrap
          className={`invoice-template-editor-message__swatch invoice-template-editor-message__swatch--custom${
            isCustomSelected
              ? " invoice-template-editor-message__swatch--selected"
              : ""
          }`}
          variant="default"
          variantType="subtle"
          size="small"
          type="button"
          aria-label="Pick a custom colour"
          aria-pressed={isCustomSelected}
          aria-haspopup="dialog"
          onClick={() => customColourInputRef.current?.click()}
        >
          <span
            className="invoice-template-editor-message__custom-swatch-fill"
            aria-hidden
          >
            {/* Plus marks this as “add a colour” rather than another preset swatch. */}
            <Icon type="add" inverse />
          </span>
        </ButtonNext>

        <input
          ref={customColourInputRef}
          className="invoice-template-editor-message__native-colour"
          type="color"
          value={(normaliseHex(accentHex) ?? accentHex).toLowerCase()}
          aria-label="Custom invoice colour"
          onInput={(event) => {
            onAccentHexChange((event.target as HTMLInputElement).value);
          }}
          onChange={(event) => {
            onAccentHexChange(event.target.value);
          }}
        />
      </div>
    </div>
  );
}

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
