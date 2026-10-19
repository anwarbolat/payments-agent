import { type ChangeEvent } from "react";
import { Option, Select } from "carbon-react/lib/components/select";
import Textarea from "carbon-react/lib/components/textarea";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { InvoiceColourPalette } from "../../components/invoices/InvoiceColourPalette";
import InvoiceTemplatePreview from "../../components/invoices/InvoiceTemplatePreview";
import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import {
  INVOICE_PAYMENT_TERM_OPTIONS,
  isInvoicePaymentTermId,
} from "../../data/invoiceSettingsData";
import { INVOICE_TEMPLATE_LAYOUT_OPTIONS } from "../../data/invoiceTemplateThemes";
import { useInvoiceSettings } from "../../hooks/useInvoiceSettings";
import "../../components/list-page/list-page.css";
import "../../components/copilot-sidebar/copilot-invoice-template.css";
import "./invoicing-settings.css";
import "./settings-page.css";

export default function InvoicingSettingsPage() {
  const {
    layout,
    accentHex,
    paymentTermId,
    defaultNote,
    setLayout,
    setAccentHex,
    setPaymentTermId,
    setDefaultNote,
    restoreDefaults,
  } = useInvoiceSettings();

  return (
    <div className="product-shell-page settings-page invoicing-settings-page">
      <header className="invoicing-settings__header">
        <Typography variant="h1" as="h1" mb={1}>
          Invoicing
        </Typography>
        <Typography variant="p" as="p" m={0}>
          Choose how sales invoices look and the defaults used when you create them.
          Changes apply immediately and are saved in this browser.
        </Typography>
      </header>

      <div className="invoicing-settings__layout">
        <div className="invoicing-settings__form">
          <section
            className="invoicing-settings__section"
            aria-labelledby="invoicing-appearance-heading"
          >
            <Typography id="invoicing-appearance-heading" variant="h3" as="h2" mb={0}>
              Appearance
            </Typography>
            <Typography variant="p" as="p" m={0} className="invoicing-settings__section-intro">
              The logo is taken from your business details. Layout and colour update the
              preview on the right.
            </Typography>

            <fieldset className="invoicing-settings__layout-field">
              <legend className="invoicing-settings__layout-legend">Layout</legend>
              {/* Same Theme 1 / 2 / 3 segmented tabs as the Copilot invoice canvas. */}
              <div className="invoice-template-style-controls__tabs list-page__tabs-bar">
                <ListPageStatusControl
                  activeId={layout}
                  ariaLabel="Suggested invoice themes"
                  onChange={setLayout}
                  options={INVOICE_TEMPLATE_LAYOUT_OPTIONS}
                />
              </div>
            </fieldset>

            <fieldset className="invoicing-settings__layout-field invoicing-settings__colour">
              <legend className="invoicing-settings__layout-legend">Accent colour</legend>
              {/* Same circular swatches as the Copilot invoice canvas. */}
              <InvoiceColourPalette
                id="invoice-settings-colour-controls"
                accentHex={accentHex}
                onAccentHexChange={setAccentHex}
              />
            </fieldset>
          </section>

          <section
            className="invoicing-settings__section"
            aria-labelledby="invoicing-defaults-heading"
          >
            <Typography id="invoicing-defaults-heading" variant="h3" as="h2" mb={0}>
              Defaults
            </Typography>
            <Typography variant="p" as="p" m={0} className="invoicing-settings__section-intro">
              Applied to new invoices. Existing invoices keep the details they were sent with.
            </Typography>

            <Select
              label="Payment terms"
              name="invoice-payment-terms"
              value={paymentTermId}
              onChange={(event) => {
                if (isInvoicePaymentTermId(event.target.value)) {
                  setPaymentTermId(event.target.value);
                }
              }}
            >
              {INVOICE_PAYMENT_TERM_OPTIONS.map((option) => (
                <Option key={option.id} text={option.label} value={option.id} />
              ))}
            </Select>

            <Textarea
              label="Default note"
              name="invoice-default-note"
              value={defaultNote}
              rows={3}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
                setDefaultNote(event.target.value);
              }}
            />
          </section>

          <div className="invoicing-settings__restore">
            <ButtonNext variantType="tertiary" size="small" onClick={restoreDefaults}>
              Restore defaults
            </ButtonNext>
          </div>
        </div>

        <aside className="invoicing-settings__preview" aria-label="Invoice preview">
          <Typography variant="h3" as="h2" mb={1}>
            Preview
          </Typography>
          <Typography variant="p" as="p" m={0} className="invoicing-settings__preview-intro">
            Sample invoice for Rose &amp; Rye Bakery. This is the same template customers
            receive — edited here, not in chat.
          </Typography>
          <InvoiceTemplatePreview
            className="invoice-template-preview--settings-page"
            layout={layout}
            accentHex={accentHex}
            paymentTermId={paymentTermId}
            note={defaultNote}
          />
        </aside>
      </div>
    </div>
  );
}
