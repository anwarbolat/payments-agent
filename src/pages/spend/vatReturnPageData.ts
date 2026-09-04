// MOCK DATA — replace with real API responses

import { ROSE_AND_RYE_VAT_RETURN } from "../../data/vatReturnData";

export type { VatReturnBox } from "../../data/vatReturnData";

/** Same nine-box table as the Copilot VAT canvas — one source of truth. */
export const VAT_RETURN_BOXES = ROSE_AND_RYE_VAT_RETURN.boxes;

export const VAT_ACTIVITY_ITEMS = [
  {
    id: "box-one",
    actor: "Copilot",
    timestamp: "4:53 pm",
    title: "Box 1 updated to £24,940.00",
    preview: "Latest sales entries included in your VAT return",
  },
  {
    id: "duplicates",
    actor: "Copilot",
    timestamp: "1:34 pm",
    title: "Removed 5 duplicate invoices",
    preview: "Duplicate invoice records excluded from the return",
  },
  {
    id: "reconciled",
    actor: "Copilot",
    timestamp: "1:01 pm",
    title: "Reconciled all 9 boxes to your ledger",
    preview: "VAT box totals now match your accounting records",
  },
  {
    id: "reverse-charge",
    actor: "Copilot",
    timestamp: "7:40 am",
    title: "Applied reverse charge to CloudFlow invoice",
    preview: "Reverse-charge VAT included in the correct boxes",
  },
];
