import { type CSSProperties } from "react";
import Typography from "carbon-react/lib/components/typography";
import {
  ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE,
  ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT,
  ROSE_AND_RYE_WEBSITE_SOURCE,
} from "../../data/companiesHouseData";
import {
  DEFAULT_INVOICE_NOTE,
  DEFAULT_INVOICE_PAYMENT_TERM,
  INVOICE_TEMPLATE_SAMPLE_LINES,
  INVOICE_TEMPLATE_SAMPLE_TOTAL,
  formatInvoicePounds,
  formatInvoiceTotal,
  getInvoiceTemplatePreviewCopy,
  type InvoicePaymentTermId,
} from "../../data/invoiceSettingsData";
import {
  DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  DEFAULT_INVOICE_TEMPLATE_LAYOUT,
  type InvoiceTemplateLayoutId,
} from "../../data/invoiceTemplateThemes";
import { resolveInvoiceAccessiblePalette } from "../../utils/invoiceTemplateContrast";
import { getLogoKitUrl } from "../../utils/logoKit";
import "../copilot-sidebar/copilot-invoice-template.css";

type InvoiceTemplatePreviewProps = {
  layout?: InvoiceTemplateLayoutId;
  accentHex?: string;
  paymentTermId?: InvoicePaymentTermId;
  note?: string;
  className?: string;
};

/**
 * Presentational sales-invoice template. Shared by the Copilot canvas (onboarding)
 * and Invoicing settings so layout and colour stay in sync.
 *
 * Maps to: prototype document template — not a Carbon component.
 */
export default function InvoiceTemplatePreview({
  layout = DEFAULT_INVOICE_TEMPLATE_LAYOUT,
  accentHex = DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  paymentTermId = DEFAULT_INVOICE_PAYMENT_TERM,
  note = DEFAULT_INVOICE_NOTE,
  className,
}: InvoiceTemplatePreviewProps) {
  const company = ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE;
  const bank = ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT;
  const palette = resolveInvoiceAccessiblePalette(accentHex, layout);
  const copy = getInvoiceTemplatePreviewCopy(paymentTermId, note);
  const classNames = [
    "invoice-template-preview",
    `invoice-template-preview--layout-${layout}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className={classNames}
      aria-label="Personalised invoice template preview"
      id={`invoice-template-layout-${layout}`}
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

      <section className="invoice-template-preview__details" aria-label="Invoice details">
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
            <strong>Invoice number:</strong> {copy.invoiceNumber}
          </Typography>
          <Typography variant="small" as="p" m={0}>
            <strong>Invoice date:</strong> {copy.invoiceDateLabel}
          </Typography>
          <Typography variant="small" as="p" m={0}>
            <strong>Customer reference:</strong> P0123456
          </Typography>
          <Typography variant="small" as="p" m={0}>
            <strong>Due:</strong> {copy.dueDateLabel}
          </Typography>
        </div>
      </section>

      <section className="invoice-template-preview__summary" aria-label="Invoice summary">
        <Typography variant="strong" as="p" m={0}>
          Invoice summary
        </Typography>
        <Typography variant="small" as="p" m={0}>
          Fresh bakery wholesale order for café wholesale customers.
        </Typography>
      </section>

      <section className="invoice-template-preview__items" aria-label="Invoice items">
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
            {INVOICE_TEMPLATE_SAMPLE_LINES.map((line) => (
              <tr key={line.description}>
                <td>{line.description}</td>
                <td>{line.quantity}</td>
                <td>{formatInvoicePounds(line.unitPrice)}</td>
                <td>{formatInvoicePounds(line.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="invoice-template-preview__payment" aria-label="Payment information">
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
            {copy.paymentNote}
          </Typography>
        </div>
        <div className="invoice-template-preview__totals">
          <Typography variant="h2" as="p" m={0}>
            Total {formatInvoiceTotal(INVOICE_TEMPLATE_SAMPLE_TOTAL)}
          </Typography>
          <Typography variant="strong" as="p" m={0}>
            {copy.dueTotalsLabel}
          </Typography>
        </div>
      </section>

      <section className="invoice-template-preview__note" aria-label="Invoice note">
        <Typography variant="strong" as="p" m={0}>
          Note
        </Typography>
        <Typography variant="small" as="p" m={0}>
          {copy.note}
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
  );
}
