import { useRef } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Icon from "carbon-react/lib/components/icon";
import {
  findInvoiceTemplateThemeByHex,
  INVOICE_TEMPLATE_THEME_OPTIONS,
} from "../../data/invoiceTemplateThemes";
import { normaliseHex } from "../../utils/invoiceTemplateContrast";
import "../copilot-sidebar/copilot-invoice-template.css";

type InvoiceColourPaletteProps = {
  accentHex: string;
  onAccentHexChange: (hex: string) => void;
  id?: string;
};

/**
 * Circular invoice colour swatches used in Copilot chat and Invoicing settings.
 * The plus swatch opens the native colour picker for a custom accent.
 */
export function InvoiceColourPalette({
  accentHex,
  onAccentHexChange,
  id = "invoice-template-colour-controls",
}: InvoiceColourPaletteProps) {
  const customColourInputRef = useRef<HTMLInputElement>(null);
  const normalisedAccent = normaliseHex(accentHex) ?? accentHex;
  const matchedPreset = findInvoiceTemplateThemeByHex(normalisedAccent);
  const isCustomSelected = matchedPreset == null;

  return (
    <div id={id} className="invoice-template-editor-message__controls">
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
