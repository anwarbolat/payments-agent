import type { NewCustomerDraft } from "../../data/newCustomerFormData";
import type { NewInvoiceDraft } from "../../data/newInvoiceFormData";

/**
 * PROTOTYPE: when Copilot applies a new create draft while the form page is
 * already open, React Router may not remount the page. These events let the
 * form replace its fields without relying on a same-path navigation alone.
 */

export const COPILOT_CUSTOMER_DRAFT_EVENT = "sbc:copilot-customer-draft";
export const COPILOT_INVOICE_DRAFT_EVENT = "sbc:copilot-invoice-draft";

export function publishCopilotCustomerDraft(draft: NewCustomerDraft) {
  window.dispatchEvent(
    new CustomEvent<NewCustomerDraft>(COPILOT_CUSTOMER_DRAFT_EVENT, { detail: draft }),
  );
}

export function publishCopilotInvoiceDraft(draft: NewInvoiceDraft) {
  window.dispatchEvent(
    new CustomEvent<NewInvoiceDraft>(COPILOT_INVOICE_DRAFT_EVENT, { detail: draft }),
  );
}
