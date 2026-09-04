import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { InvoiceActionId } from "../../data/invoiceActions";
import type { InvoiceListItem } from "../../data/invoicesPageData";
import { useInvoiceWorkspace } from "./InvoiceWorkspaceContext";

export function useInvoiceActionHandler(
  onView?: (invoice: InvoiceListItem) => void,
  onExpand?: (invoice: InvoiceListItem) => void,
) {
  const navigate = useNavigate();
  const { openDialog, duplicateInvoice } = useInvoiceWorkspace();

  return useCallback(
    (actionId: InvoiceActionId, invoice: InvoiceListItem) => {
      switch (actionId) {
        case "view":
          onView?.(invoice);
          return;
        case "expand":
          onExpand?.(invoice);
          return;
        case "duplicate": {
          const copy = duplicateInvoice(invoice.id);
          if (copy) onView?.(copy);
          return;
        }
        case "email":
        case "reminder":
        case "share-link":
        case "print":
        case "download":
        case "void":
        case "delete":
        case "convert":
        case "record-payment":
        case "unallocate":
        case "send-receipt":
        case "mark-as-sent":
        case "compare-versions":
          openDialog({ type: actionId, invoiceId: invoice.id });
          return;
        default:
          navigate(invoice.detailPath ?? `/invoices/${invoice.id}`);
      }
    },
    [duplicateInvoice, navigate, onExpand, onView, openDialog],
  );
}
