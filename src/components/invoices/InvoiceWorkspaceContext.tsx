import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { InvoiceActivityItem } from "../../data/invoiceActivityData";
import {
  INVOICE_LIST,
  type InvoiceListItem,
  type InvoiceLifecycleStatus,
  type InvoiceTabId,
} from "../../data/invoicesPageData";
import { formatClockTime, formatDDMMMYYYY, mockNow } from "../../utils/mockDates";

export type InvoiceDialogType =
  | "email"
  | "reminder"
  | "share-link"
  | "print"
  | "download"
  | "void"
  | "delete"
  | "convert"
  | "record-payment"
  | "unallocate"
  | "send-receipt"
  | "mark-as-sent"
  | "compare-versions"
  | "import"
  | "export"
  | "credit-note";

export type InvoiceDialogState = {
  type: InvoiceDialogType;
  invoiceId?: string;
};

type InvoiceWorkspaceValue = {
  invoices: InvoiceListItem[];
  commentsByInvoiceId: Record<string, InvoiceActivityItem[]>;
  statusMessage: string;
  dialog: InvoiceDialogState | null;
  getInvoice: (invoiceKey: string) => InvoiceListItem | undefined;
  openDialog: (dialog: InvoiceDialogState) => void;
  closeDialog: () => void;
  addComment: (invoiceId: string, text: string) => void;
  duplicateInvoice: (invoiceId: string) => InvoiceListItem | undefined;
  convertDraft: (invoiceId: string) => void;
  markAsSent: (invoiceId: string) => void;
  voidInvoice: (invoiceId: string, reason: string) => void;
  deleteDraft: (invoiceId: string) => void;
  recordPayment: (invoiceId: string, amountGbp: number) => void;
  unallocatePayment: (invoiceId: string) => void;
  announce: (message: string) => void;
};

const InvoiceWorkspaceContext = createContext<InvoiceWorkspaceValue | null>(null);

function cloneInvoice(invoice: InvoiceListItem): InvoiceListItem {
  return {
    ...invoice,
    addressLines: [...invoice.addressLines],
    shippingAddressLines: [...invoice.shippingAddressLines],
  };
}

function tabForLifecycle(status: InvoiceLifecycleStatus, dueDate: string): InvoiceTabId {
  if (status === "draft") return "drafts";
  if (status === "paid") return "paid";
  if (status === "voided") return "voided";
  if (status === "overdue") return "overdue";
  // Part-paid stays on overdue if past due.
  const due = Date.parse(dueDate);
  if (status === "part-paid" && Number.isFinite(due) && due < mockNow().getTime()) {
    return "overdue";
  }
  return "outstanding";
}

export function InvoiceWorkspaceProvider({ children }: { children: ReactNode }) {
  const [invoices, setInvoices] = useState<InvoiceListItem[]>(() =>
    INVOICE_LIST.map(cloneInvoice),
  );
  const [commentsByInvoiceId, setCommentsByInvoiceId] = useState<
    Record<string, InvoiceActivityItem[]>
  >({});
  const [statusMessage, setStatusMessage] = useState("");
  const [dialog, setDialog] = useState<InvoiceDialogState | null>(null);

  const getInvoice = useCallback(
    (invoiceKey: string) =>
      invoices.find((invoice) => invoice.id === invoiceKey || invoice.number === invoiceKey),
    [invoices],
  );

  const announce = useCallback((message: string) => {
    setStatusMessage(message);
  }, []);

  const patchInvoice = useCallback(
    (invoiceId: string, updater: (invoice: InvoiceListItem) => InvoiceListItem) => {
      setInvoices((current) =>
        current.map((invoice) => (invoice.id === invoiceId ? updater(invoice) : invoice)),
      );
    },
    [],
  );

  const addComment = useCallback((invoiceId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = mockNow();
    const item: InvoiceActivityItem = {
      id: `${invoiceId}-comment-${Date.now()}`,
      type: "comment",
      title: "Comment added",
      actor: "You",
      timestamp: formatDDMMMYYYY(now),
      time: formatClockTime(now.getHours(), now.getMinutes()),
      preview: trimmed,
    };
    setCommentsByInvoiceId((current) => ({
      ...current,
      [invoiceId]: [item, ...(current[invoiceId] ?? [])],
    }));
    setStatusMessage("Comment added to activity.");
  }, []);

  const duplicateInvoice = useCallback(
    (invoiceId: string) => {
      const source = invoices.find((invoice) => invoice.id === invoiceId);
      if (!source) return undefined;
      const copy: InvoiceListItem = {
        ...cloneInvoice(source),
        id: `draft-copy-${Date.now()}`,
        number: source.number.startsWith("SI-") ? `${source.number}-COPY` : `SI-COPY`,
        status: "drafts",
        lifecycleStatus: "draft",
        outstandingGbp: 0,
        paidDate: undefined,
        daysOverdue: undefined,
        detailPath: "",
      };
      copy.detailPath = `/invoices/${copy.id}`;
      setInvoices((current) => [copy, ...current]);
      setStatusMessage(`Duplicated ${source.number} as ${copy.number}.`);
      return copy;
    },
    [invoices],
  );

  const convertDraft = useCallback(
    (invoiceId: string) => {
      patchInvoice(invoiceId, (invoice) => ({
        ...invoice,
        status: "outstanding",
        lifecycleStatus: "sent",
        outstandingGbp: invoice.totalGbp,
      }));
      setStatusMessage("Draft converted to an outstanding invoice.");
    },
    [patchInvoice],
  );

  const markAsSent = useCallback(
    (invoiceId: string) => {
      patchInvoice(invoiceId, (invoice) => ({
        ...invoice,
        status: "outstanding",
        lifecycleStatus: "sent",
        outstandingGbp: invoice.totalGbp,
      }));
      setStatusMessage("Invoice marked as sent.");
    },
    [patchInvoice],
  );

  const voidInvoice = useCallback(
    (invoiceId: string, reason: string) => {
      patchInvoice(invoiceId, (invoice) => ({
        ...invoice,
        status: "voided",
        lifecycleStatus: "voided",
        outstandingGbp: 0,
        daysOverdue: undefined,
      }));
      setStatusMessage(
        reason.trim()
          ? `Invoice voided. Reason: ${reason.trim()}`
          : "Invoice voided.",
      );
    },
    [patchInvoice],
  );

  const deleteDraft = useCallback(
    (invoiceId: string) => {
      setInvoices((current) => current.filter((invoice) => invoice.id !== invoiceId));
      setStatusMessage("Draft invoice deleted.");
    },
    [],
  );

  const recordPayment = useCallback(
    (invoiceId: string, amountGbp: number) => {
      patchInvoice(invoiceId, (invoice) => {
        const nextOutstanding = Math.max(0, Math.round((invoice.outstandingGbp - amountGbp) * 100) / 100);
        const lifecycleStatus: InvoiceLifecycleStatus =
          nextOutstanding === 0 ? "paid" : "part-paid";
        const status = tabForLifecycle(
          nextOutstanding === 0 ? "paid" : nextOutstanding < invoice.totalGbp ? "part-paid" : invoice.lifecycleStatus,
          invoice.dueDate,
        );
        return {
          ...invoice,
          outstandingGbp: nextOutstanding,
          lifecycleStatus,
          status: nextOutstanding === 0 ? "paid" : status,
          paidDate: nextOutstanding === 0 ? formatDDMMMYYYY(mockNow()) : invoice.paidDate,
          lastPaymentDate: formatDDMMMYYYY(mockNow()),
          daysOverdue: nextOutstanding === 0 ? undefined : invoice.daysOverdue,
        };
      });
      setStatusMessage(`Recorded a payment of £${amountGbp.toFixed(2)}.`);
    },
    [patchInvoice],
  );

  const unallocatePayment = useCallback(
    (invoiceId: string) => {
      patchInvoice(invoiceId, (invoice) => {
        const lifecycleStatus: InvoiceLifecycleStatus =
          invoice.status === "overdue" || (invoice.daysOverdue ?? 0) > 0
            ? "overdue"
            : "sent";
        return {
          ...invoice,
          outstandingGbp: invoice.totalGbp,
          lifecycleStatus,
          status: tabForLifecycle(lifecycleStatus, invoice.dueDate),
          paidDate: undefined,
        };
      });
      setStatusMessage("Payment unallocated.");
    },
    [patchInvoice],
  );

  const value = useMemo<InvoiceWorkspaceValue>(
    () => ({
      invoices,
      commentsByInvoiceId,
      statusMessage,
      dialog,
      getInvoice,
      openDialog: setDialog,
      closeDialog: () => setDialog(null),
      addComment,
      duplicateInvoice,
      convertDraft,
      markAsSent,
      voidInvoice,
      deleteDraft,
      recordPayment,
      unallocatePayment,
      announce,
    }),
    [
      invoices,
      commentsByInvoiceId,
      statusMessage,
      dialog,
      getInvoice,
      addComment,
      duplicateInvoice,
      convertDraft,
      markAsSent,
      voidInvoice,
      deleteDraft,
      recordPayment,
      unallocatePayment,
      announce,
    ],
  );

  return (
    <InvoiceWorkspaceContext.Provider value={value}>
      {children}
    </InvoiceWorkspaceContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInvoiceWorkspace() {
  const context = useContext(InvoiceWorkspaceContext);
  if (!context) {
    throw new Error("useInvoiceWorkspace must be used within InvoiceWorkspaceProvider");
  }
  return context;
}
