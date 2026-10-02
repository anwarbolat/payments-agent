import { IconFileInvoice } from "@tabler/icons-react";
import {
  getNewInvoiceDraftDisplayRows,
  getNewInvoiceDraftLineItemLines,
  type NewInvoiceDraft,
} from "../../data/newInvoiceFormData";
import { CopilotFormDraftPod } from "./CopilotFormDraftPod";

type CopilotInvoiceDraftCardProps = {
  draft: NewInvoiceDraft;
};

/** Inline Copilot summary of prefilled New invoice fields — matches the customer create pod. */
export function CopilotInvoiceDraftCard({ draft }: CopilotInvoiceDraftCardProps) {
  const rows = getNewInvoiceDraftDisplayRows(draft);
  const lineItemLines = getNewInvoiceDraftLineItemLines(draft);

  return (
    <CopilotFormDraftPod
      title="Edit invoice"
      icon={IconFileInvoice}
      rows={rows}
      sections={[{ title: "Line items", lines: lineItemLines }]}
    />
  );
}
