import {
  INVOICE_LIFECYCLE_LABELS,
  formatInvoiceGbp,
  type InvoiceLifecycleStatus,
  type InvoiceListItem,
  type InvoiceTabId,
} from "../data/invoicesPageData";

export type InvoiceSortColumn =
  | "number"
  | "customer"
  | "reference"
  | "status"
  | "invoiceDate"
  | "dueDate"
  | "total"
  | "outstanding";

export type InvoiceSortDirection = "asc" | "desc";

export type InvoiceColumnId =
  | "number"
  | "customer"
  | "reference"
  | "status"
  | "invoiceDate"
  | "dueDate"
  | "daysOverdue"
  | "total"
  | "outstanding"
  | "actions";

export type InvoiceListFilters = {
  customers: ReadonlySet<string>;
  statuses: ReadonlySet<InvoiceLifecycleStatus>;
  amountMin: string;
  amountMax: string;
  dueFrom: string;
  dueTo: string;
};

export function createEmptyInvoiceListFilters(): InvoiceListFilters {
  return {
    customers: new Set(),
    statuses: new Set(),
    amountMin: "",
    amountMax: "",
    dueFrom: "",
    dueTo: "",
  };
}

export function cloneInvoiceListFilters(filters: InvoiceListFilters): InvoiceListFilters {
  return {
    customers: new Set(filters.customers),
    statuses: new Set(filters.statuses),
    amountMin: filters.amountMin,
    amountMax: filters.amountMax,
    dueFrom: filters.dueFrom,
    dueTo: filters.dueTo,
  };
}

export function countActiveInvoiceListFilters(filters: InvoiceListFilters) {
  return [
    filters.customers.size > 0,
    filters.statuses.size > 0,
    Boolean(filters.amountMin || filters.amountMax),
    Boolean(filters.dueFrom || filters.dueTo),
  ].filter(Boolean).length;
}

export function parseFilterAmount(value: string) {
  const trimmed = value.trim().replace(/[£,]/g, "");
  if (!trimmed) return null;
  const amount = Number(trimmed);
  return Number.isFinite(amount) ? amount : null;
}

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

export function parseDisplayDate(value: string) {
  const match = value.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = MONTHS[match[2]];
  const year = Number(match[3]);
  if (month == null) return null;
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }
  return date.getTime();
}

export function parseFilterDate(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const isoMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (isoMatch) {
    const day = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const year = Number(isoMatch[3]);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year
      || date.getMonth() !== month - 1
      || date.getDate() !== day
    ) {
      return null;
    }
    return date.getTime();
  }
  return parseDisplayDate(trimmed);
}

export function invoiceMatchesSearch(invoice: InvoiceListItem, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  return [
    invoice.number,
    invoice.customer,
    invoice.reference,
    invoice.customerEmail,
    INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus],
    invoice.invoiceDate,
    invoice.dueDate,
    invoice.paidDate ?? "",
    formatInvoiceGbp(invoice.totalGbp),
    formatInvoiceGbp(invoice.outstandingGbp),
  ].some((value) => value.toLowerCase().includes(normalized));
}

export function invoiceMatchesFilters(invoice: InvoiceListItem, filters: InvoiceListFilters) {
  if (filters.customers.size > 0 && !filters.customers.has(invoice.customer)) {
    return false;
  }
  if (filters.statuses.size > 0 && !filters.statuses.has(invoice.lifecycleStatus)) {
    return false;
  }

  const minAmount = parseFilterAmount(filters.amountMin);
  const maxAmount = parseFilterAmount(filters.amountMax);
  if (minAmount != null && invoice.totalGbp < minAmount) return false;
  if (maxAmount != null && invoice.totalGbp > maxAmount) return false;

  const dueTime = parseDisplayDate(invoice.dueDate);
  const dueFrom = parseFilterDate(filters.dueFrom);
  const dueTo = parseFilterDate(filters.dueTo);
  if (dueFrom != null && dueTime != null && dueTime < dueFrom) return false;
  if (dueTo != null && dueTime != null && dueTime > dueTo) return false;

  return true;
}

export function compareInvoices(
  left: InvoiceListItem,
  right: InvoiceListItem,
  column: InvoiceSortColumn,
  direction: InvoiceSortDirection,
) {
  const multiplier = direction === "asc" ? 1 : -1;

  const text = (a: string, b: string) => a.localeCompare(b, "en-GB") * multiplier;
  const amount = (a: number, b: number) => (a - b) * multiplier;
  const date = (a: string, b: string) =>
    ((parseDisplayDate(a) ?? 0) - (parseDisplayDate(b) ?? 0)) * multiplier;

  switch (column) {
    case "number":
      return text(left.number, right.number);
    case "customer":
      return text(left.customer, right.customer);
    case "reference":
      return text(left.reference, right.reference);
    case "status":
      return text(
        INVOICE_LIFECYCLE_LABELS[left.lifecycleStatus],
        INVOICE_LIFECYCLE_LABELS[right.lifecycleStatus],
      );
    case "invoiceDate":
      return date(left.invoiceDate, right.invoiceDate);
    case "dueDate":
      return date(left.dueDate, right.dueDate);
    case "total":
      return amount(left.totalGbp, right.totalGbp);
    case "outstanding":
      return amount(left.outstandingGbp, right.outstandingGbp);
    default:
      return 0;
  }
}

export function statusOptionsForTab(tabId: InvoiceTabId): InvoiceLifecycleStatus[] {
  switch (tabId) {
    case "drafts":
      return ["draft"];
    case "outstanding":
      return ["sent", "viewed", "part-paid"];
    case "overdue":
      return ["overdue", "part-paid"];
    case "paid":
      return ["paid"];
    case "voided":
      return ["voided"];
    default:
      return [];
  }
}

export function defaultHiddenInvoiceColumns(): Set<InvoiceColumnId> {
  return new Set();
}

export function invoiceColumnOptions(tabId: InvoiceTabId): { id: InvoiceColumnId; label: string }[] {
  const columns: { id: InvoiceColumnId; label: string }[] = [
    { id: "reference", label: "Reference" },
    { id: "status", label: "Status" },
    { id: "invoiceDate", label: "Invoice date" },
    { id: tabId === "paid" ? "dueDate" : "dueDate", label: tabId === "paid" ? "Paid date" : "Due date" },
  ];
  if (tabId === "overdue") {
    columns.push({ id: "daysOverdue", label: "Days overdue" });
  }
  columns.push({ id: "total", label: "Total" }, { id: "outstanding", label: "Outstanding" });
  return columns;
}
