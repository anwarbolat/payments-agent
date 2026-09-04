// MOCK DATA — replace with real API responses

import type { InvoiceLifecycleStatus, InvoiceListItem } from "./invoicesPageData";

export type InvoiceActionId =
  | "view"
  | "expand"
  | "email"
  | "reminder"
  | "share-link"
  | "print"
  | "download"
  | "duplicate"
  | "void"
  | "delete"
  | "convert"
  | "record-payment"
  | "unallocate"
  | "send-receipt"
  | "mark-as-sent"
  | "compare-versions";

export type InvoiceActionItem = {
  id: InvoiceActionId;
  label: string;
  destructive?: boolean;
  dividerBefore?: boolean;
};

export function lifecycleLeadingAction(
  status: InvoiceLifecycleStatus,
): InvoiceActionItem | null {
  switch (status) {
    case "draft":
      return { id: "convert", label: "Convert invoice" };
    case "sent":
    case "viewed":
    case "overdue":
      return { id: "reminder", label: "Send reminder" };
    case "part-paid":
      return { id: "record-payment", label: "Record payment" };
    case "paid":
      return { id: "send-receipt", label: "Send receipt" };
    case "voided":
      return { id: "duplicate", label: "Duplicate" };
    default:
      return null;
  }
}

export function lifecycleMenuActions(
  invoice: InvoiceListItem,
  options?: { includeView?: boolean; includeExpand?: boolean },
): InvoiceActionItem[] {
  const status = invoice.lifecycleStatus;
  const actions: InvoiceActionItem[] = [];

  if (options?.includeView) {
    actions.push({ id: "view", label: "View" });
  }
  if (options?.includeExpand) {
    actions.push({ id: "expand", label: "Open full page" });
  }

  if (status === "draft") {
    actions.push(
      { id: "convert", label: "Convert invoice" },
      { id: "email", label: "Email invoice" },
      { id: "duplicate", label: "Duplicate" },
      { id: "mark-as-sent", label: "Mark as sent" },
      { id: "delete", label: "Delete", destructive: true, dividerBefore: true },
    );
    return actions;
  }

  if (status === "voided") {
    actions.push(
      { id: "duplicate", label: "Duplicate" },
      { id: "download", label: "Download PDF" },
    );
    return actions;
  }

  actions.push(
    { id: "email", label: "Email invoice" },
    { id: "share-link", label: "Manage link" },
    { id: "print", label: "Print preview" },
    { id: "download", label: "Download PDF" },
    { id: "duplicate", label: "Duplicate" },
  );

  if (status === "sent" || status === "viewed" || status === "overdue" || status === "part-paid") {
    actions.push({ id: "reminder", label: "Send reminder" });
  }

  if (status !== "paid") {
    actions.push({ id: "record-payment", label: "Record payment" });
  }

  if (status === "paid" || status === "part-paid") {
    actions.push({ id: "send-receipt", label: "Send receipt" });
    actions.push({ id: "unallocate", label: "Unallocate payment" });
  }

  if (status !== "paid" && status !== "part-paid") {
    actions.push({
      id: "void",
      label: "Void invoice",
      destructive: true,
      dividerBefore: true,
    });
  }

  return actions;
}
