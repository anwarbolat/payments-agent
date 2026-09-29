import { IconFileInvoice } from "@tabler/icons-react";
import {
  getNewInvoiceDraftDisplayRows,
  type NewInvoiceDraft,
} from "../../data/newInvoiceFormData";
import { CopilotFormDraftPod } from "./CopilotFormDraftPod";

type CopilotInvoiceDraftCardProps = {
  draft: NewInvoiceDraft;
};

/** Inline Copilot summary of prefilled New invoice fields — matches the customer create pod. */
export function CopilotInvoiceDraftCard({ draft }: CopilotInvoiceDraftCardProps) {
  const rows = getNewInvoiceDraftDisplayRows(draft);

  return (
    <CopilotFormDraftPod
      title="Edit invoice"
      icon={IconFileInvoice}
      rows={rows}
    />
  );
}
