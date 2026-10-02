import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Option, Select } from "carbon-react/lib/components/select";
import Textarea from "carbon-react/lib/components/textarea";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import PrototypeFormBanner from "../../../components/prototype/PrototypeFormBanner";
import UnsavedFormLeaveDialog from "../../../components/unsaved-form/UnsavedFormLeaveDialog";
import useUnsavedFormLeaveGuard, {
  markUnsavedFormResolved,
} from "../../../components/unsaved-form/useUnsavedFormLeaveGuard";
import { PRODUCT_SHELL_ROUTES } from "../../../data/productShellNav";
import {
  emptyNewInvoiceDraft,
  getNewInvoiceSubtotal,
  NEW_INVOICE_ADDRESS_COUNTRIES,
  NEW_INVOICE_DRAFT_LOCATION_STATE_KEY,
  newInvoiceDraftHasEnteredData,
  type NewInvoiceDraft,
  type NewInvoiceLineItem,
} from "../../../data/newInvoiceFormData";
import { COPILOT_INVOICE_DRAFT_EVENT } from "../../../utils/copilotFormDraftEvents";
import NewInvoiceLineItems from "./NewInvoiceLineItems";
import "./new-invoice.css";

function readLineItems(value: unknown, fallback: NewInvoiceLineItem[]): NewInvoiceLineItem[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.map((raw) => {
    const item = (raw ?? {}) as Partial<NewInvoiceLineItem>;
    return {
      description: typeof item.description === "string" ? item.description : "",
      quantity: typeof item.quantity === "string" ? item.quantity : "1",
      unitPrice: typeof item.unitPrice === "string" ? item.unitPrice : "",
    };
  });
}

function readDraftFromLocationState(state: unknown): NewInvoiceDraft | null {
  if (!state || typeof state !== "object") return null;
  const draft = (state as Record<string, unknown>)[NEW_INVOICE_DRAFT_LOCATION_STATE_KEY];
  if (!draft || typeof draft !== "object") return null;
  const candidate = draft as Partial<NewInvoiceDraft>;
  const empty = emptyNewInvoiceDraft();
  return {
    duplicatedFromInvoiceNumber:
      typeof candidate.duplicatedFromInvoiceNumber === "string"
        ? candidate.duplicatedFromInvoiceNumber
        : undefined,
    customerName: typeof candidate.customerName === "string" ? candidate.customerName : empty.customerName,
    customerEmail:
      typeof candidate.customerEmail === "string" ? candidate.customerEmail : empty.customerEmail,
    billingAddressLine1:
      typeof candidate.billingAddressLine1 === "string"
        ? candidate.billingAddressLine1
        : empty.billingAddressLine1,
    billingCity: typeof candidate.billingCity === "string" ? candidate.billingCity : empty.billingCity,
    billingPostcode:
      typeof candidate.billingPostcode === "string"
        ? candidate.billingPostcode
        : empty.billingPostcode,
    billingCountry:
      typeof candidate.billingCountry === "string"
        ? candidate.billingCountry
        : empty.billingCountry,
    lineItems: readLineItems(candidate.lineItems, empty.lineItems),
    dueDate: typeof candidate.dueDate === "string" ? candidate.dueDate : empty.dueDate,
    notes: typeof candidate.notes === "string" ? candidate.notes : empty.notes,
  };
}

/**
 * Create-invoice form for Sales → Invoices.
 * Prototype screen with the main fields Copilot asks for when starting an invoice.
 * Prefills from Copilot when opened with location state — and again if Copilot
 * replaces the draft while this page is already open (e.g. discard → create another).
 */
export default function NewInvoicePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const draftFromCopilot = readDraftFromLocationState(location.state);
  const [form, setForm] = useState<NewInvoiceDraft>(
    () => draftFromCopilot ?? emptyNewInvoiceDraft(),
  );

  // Copilot may apply a new draft while this form is already open (discard → create another).
  useEffect(() => {
    const draft = readDraftFromLocationState(location.state);
    if (!draft) return;
    setForm(draft);
  }, [location.key, location.state]);

  useEffect(() => {
    const onDraft = (event: Event) => {
      const draft = (event as CustomEvent<NewInvoiceDraft>).detail;
      if (!draft || typeof draft !== "object") return;
      setForm(draft);
    };
    window.addEventListener(COPILOT_INVOICE_DRAFT_EVENT, onDraft);
    return () => window.removeEventListener(COPILOT_INVOICE_DRAFT_EVENT, onDraft);
  }, []);

  const updateField = <Key extends keyof NewInvoiceDraft>(key: Key, value: NewInvoiceDraft[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const formHasEnteredData = useMemo(
    () => newInvoiceDraftHasEnteredData(form),
    [form],
  );
  const subtotal = useMemo(() => getNewInvoiceSubtotal(form), [form]);
  const invoiceLabel = form.customerName.trim() || "This invoice";
  const leaveGuard = useUnsavedFormLeaveGuard(formHasEnteredData, {
    label: invoiceLabel,
    shortLabel: invoiceLabel,
  });

  const leaveWithoutSaving = () => {
    const nextPath = leaveGuard.pendingPathRef.current ?? PRODUCT_SHELL_ROUTES.invoices;
    markUnsavedFormResolved();
    leaveGuard.allowNextNavigation();
    leaveGuard.closeLeaveDialog();
    navigate(nextPath);
  };

  const handleSave = () => {
    // PROTOTYPE: no persistence yet — return to the invoices list.
    markUnsavedFormResolved();
    leaveGuard.allowNextNavigation();
    navigate(PRODUCT_SHELL_ROUTES.invoices);
  };

  return (
    <div className="product-shell-page--full-width new-invoice-page" aria-label="New invoice">
      <PrototypeFormBanner />
      <header className="new-invoice-page__header">
        <div className="new-invoice-page__heading">
          <h1 className="new-invoice-page__title">
            <Typography variant="h1" as="span" m={0}>
              New invoice
            </Typography>
          </h1>
          <p className="new-invoice-page__subtitle">
            {form.duplicatedFromInvoiceNumber
              ? `Copied from ${form.duplicatedFromInvoiceNumber}. Check the details before you save.`
              : "Create, send and track a sales invoice until it is paid."}
          </p>
        </div>
        <div className="new-invoice-page__actions">
          <ButtonNext
            variantType="secondary"
            size="medium"
            onClick={() => navigate(PRODUCT_SHELL_ROUTES.invoices)}
          >
            Discard
          </ButtonNext>
          <ButtonNext variantType="primary" size="medium" onClick={handleSave}>
            Save invoice
          </ButtonNext>
        </div>
      </header>

      <div className="new-invoice-page__layout">
        <div className="new-invoice-page__main">
          <section aria-labelledby="new-invoice-customer-heading">
            <h2 id="new-invoice-customer-heading" className="new-invoice-section__title">
              <Typography variant="h2" as="span" m={0}>
                Customer
              </Typography>
            </h2>
            <div className="new-invoice-card">
              <div className="new-invoice-card__body">
                <Textbox
                  label="Customer name"
                  value={form.customerName}
                  onChange={(event) => updateField("customerName", event.target.value)}
                />
                <Textbox
                  label="Email"
                  value={form.customerEmail}
                  onChange={(event) => updateField("customerEmail", event.target.value)}
                />
                <Textbox
                  label="Billing address"
                  value={form.billingAddressLine1}
                  onChange={(event) => updateField("billingAddressLine1", event.target.value)}
                />
                <div className="new-invoice-card__row">
                  <Textbox
                    label="City"
                    value={form.billingCity}
                    onChange={(event) => updateField("billingCity", event.target.value)}
                  />
                  <Textbox
                    label="Postcode"
                    value={form.billingPostcode}
                    onChange={(event) => updateField("billingPostcode", event.target.value)}
                  />
                </div>
                <Select
                  label="Country"
                  value={form.billingCountry}
                  onChange={(event) => updateField("billingCountry", event.target.value)}
                >
                  {NEW_INVOICE_ADDRESS_COUNTRIES.map((option) => (
                    <Option key={option.value} text={option.text} value={option.value} />
                  ))}
                </Select>
              </div>
            </div>
          </section>

          <section aria-labelledby="new-invoice-items-heading">
            <h2 id="new-invoice-items-heading" className="new-invoice-section__title">
              <Typography variant="h2" as="span" m={0}>
                Line items
              </Typography>
            </h2>
            <p className="new-invoice-section__subtitle">
              What you are selling, with quantity and price.
            </p>
            <div className="new-invoice-card">
              <NewInvoiceLineItems
                lineItems={form.lineItems}
                subtotal={subtotal}
                onChange={(lineItems) => updateField("lineItems", lineItems)}
              />
            </div>
          </section>

          <section aria-labelledby="new-invoice-details-heading">
            <h2 id="new-invoice-details-heading" className="new-invoice-section__title">
              <Typography variant="h2" as="span" m={0}>
                Invoice details
              </Typography>
            </h2>
            <div className="new-invoice-card">
              <div className="new-invoice-card__body">
                <Textbox
                  label="Due date"
                  value={form.dueDate}
                  placeholder="e.g. 25 Apr 2026"
                  onChange={(event) => updateField("dueDate", event.target.value)}
                />
                <Textarea
                  label="Notes or payment terms"
                  value={form.notes}
                  rows={3}
                  onChange={(event) => updateField("notes", event.target.value)}
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      <UnsavedFormLeaveDialog
        open={leaveGuard.leaveDialogOpen}
        onStay={leaveGuard.closeLeaveDialog}
        onDiscard={leaveWithoutSaving}
      />
    </div>
  );
}
