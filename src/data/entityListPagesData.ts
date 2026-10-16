// MOCK DATA — replace with real API responses

import { ACCOUNTING_NAV_PAGE_SUBTITLES } from "./accountingNavPagesData";
import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";
import {
  CUSTOMER_RECORDS,
  formatDaysAgo,
  formatPence,
  type CustomerRecord,
} from "./customerDetailData";
import { getCustomerPortfolioTabIds } from "./customerListSummary";

export type EntityListTab = {
  id: string;
  label: string;
  panelId: string;
};

/** How a sortable column compares rows. Numbers and dates use `sortValues`, not the visible text. */
export type EntityListSortType = "text" | "number" | "date";

export type EntityListColumn = {
  id: string;
  label: string;
  align?: "left" | "right";
  /** When set, the header is a sort control, like the Invoices list. */
  sortType?: EntityListSortType;
};

export type EntityListRow = {
  id: string;
  tabIds: string[];
  cells: Record<string, string>;
  /** Optional second line under a cell — used for reference under client name. */
  secondaryCells?: Record<string, string>;
  /**
   * Columns rendered as a subtle text link instead of plain text.
   * Value is the accessible name; the visible label comes from `cells`.
   * PROTOTYPE: links stop row click; destinations are optional.
   */
  linkCells?: Record<string, string>;
  /** When true, the row can open a detail destination like an invoice row. */
  clickable?: boolean;
  /**
   * Sort keys for columns whose visible text would sort badly
   * (currency, counts, dates). `null` means "no value" and stays at the bottom.
   */
  sortValues?: Record<string, string | number | null>;
};

export type EntityListPageConfig = {
  ariaLabel: string;
  sectionLabel: string;
  title: string;
  subtitle?: string;
  defaultTabId: string;
  tabs: EntityListTab[];
  columns: EntityListColumn[];
  /**
   * Columns that cannot be hidden in table settings.
   * Defaults to the first column (usually the row identity).
   */
  lockedColumnIds?: string[];
  /** Columns hidden when the list first loads — still available in table settings. */
  defaultHiddenColumnIds?: string[];
  /** Starting sort, used when any column has a `sortType`. */
  defaultSortColumnId?: string;
  defaultSortDirection?: "asc" | "desc";
  rows: EntityListRow[];
  primaryActionLabel: string;
  /** Optional header button — omit when the action lives in menuActions instead. */
  secondaryActionLabel?: string;
  menuAriaLabel: string;
  menuActions: string[];
  searchAriaLabel: string;
  filterAriaLabel: string;
  settingsAriaLabel: string;
  /** When set, shows an export icon on the list toolbar (with compact tooltip). */
  exportTooltipLabel?: string;
  exportAriaLabel?: string;
  emptyTitle: string;
  emptyBody: string;
};

export function getEntityListLockedColumnIds(
  config: Pick<EntityListPageConfig, "columns" | "lockedColumnIds">,
): string[] {
  if (config.lockedColumnIds && config.lockedColumnIds.length > 0) {
    return config.lockedColumnIds;
  }

  const firstColumnId = config.columns[0]?.id;
  return firstColumnId ? [firstColumnId] : [];
}

export function getToggleableEntityListColumns(
  columns: readonly EntityListColumn[],
  lockedColumnIds: readonly string[],
): EntityListColumn[] {
  const locked = new Set(lockedColumnIds);
  return columns.filter((column) => !locked.has(column.id));
}

export function getVisibleEntityListColumns(
  columns: readonly EntityListColumn[],
  hiddenColumnIds: ReadonlySet<string>,
  lockedColumnIds: readonly string[],
): EntityListColumn[] {
  const locked = new Set(lockedColumnIds);
  return columns.filter((column) => locked.has(column.id) || !hiddenColumnIds.has(column.id));
}

export const ENTITY_LIST_PAGE_SIZE = 10;

export const ENTITY_LIST_PAGE_SIZE_OPTIONS = [10, 25, 50, 100].map((size) => ({
  id: String(size),
  name: size,
}));

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function money(amount: number): string {
  return gbp.format(amount);
}

function date(daysAgo: number): string {
  return formatDDMMMYYYY(mockDaysAgo(daysAgo));
}

function tabs(primary: string, ...additional: string[]): string[] {
  return ["all", primary, ...additional];
}

function customerListRow(customer: CustomerRecord): EntityListRow {
  const tabIds = ["all", ...getCustomerPortfolioTabIds(customer)];
  return {
    id: customer.id,
    tabIds,
    clickable: true,
    cells: {
      customer: customer.name,
      contact: customer.contactName,
      lastInvoice:
        customer.lastInvoiceDaysAgo === undefined ? "—" : formatDaysAgo(customer.lastInvoiceDaysAgo),
      openInvoices: String(customer.openInvoiceCount),
      outstanding: formatPence(customer.outstandingPence),
      totalSales: formatPence(customer.lifetimeSalesPence),
    },
    secondaryCells: {
      customer: customer.reference,
    },
    sortValues: {
      lastInvoice:
        customer.lastInvoiceDaysAgo === undefined
          ? null
          : mockDaysAgo(customer.lastInvoiceDaysAgo).getTime(),
      openInvoices: customer.openInvoiceCount,
      outstanding: customer.outstandingPence,
      totalSales: customer.lifetimeSalesPence,
    },
  };
}

export const CUSTOMERS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Customers",
  sectionLabel: "Sales",
  title: "Customers",
  subtitle: ACCOUNTING_NAV_PAGE_SUBTITLES["/customers"],
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All customers", panelId: "customers-panel-all" },
    { id: "quotes", label: "Quotes", panelId: "customers-panel-quotes" },
    { id: "drafts", label: "Draft invoices", panelId: "customers-panel-drafts" },
    { id: "outstanding", label: "Outstanding", panelId: "customers-panel-outstanding" },
    { id: "overdue", label: "Overdue", panelId: "customers-panel-overdue" },
    { id: "recently-paid", label: "Recently paid", panelId: "customers-panel-recently-paid" },
  ],
  columns: [
    { id: "customer", label: "Customer", sortType: "text" },
    { id: "contact", label: "Primary contact", sortType: "text" },
    { id: "lastInvoice", label: "Last invoice", sortType: "date" },
    { id: "openInvoices", label: "Open invoices", align: "right", sortType: "number" },
    { id: "outstanding", label: "Outstanding", align: "right", sortType: "number" },
    { id: "totalSales", label: "Total sales", align: "right", sortType: "number" },
  ],
  defaultSortColumnId: "customer",
  defaultSortDirection: "asc",
  rows: CUSTOMER_RECORDS.map(customerListRow),
  primaryActionLabel: "New customer",
  secondaryActionLabel: "Customer statements",
  menuAriaLabel: "More customer actions",
  menuActions: ["Import customers", "Export customers", "Customer settings"],
  searchAriaLabel: "Search customers",
  filterAriaLabel: "Filter customers",
  settingsAriaLabel: "Customer table settings",
  exportTooltipLabel: "Export customers",
  exportAriaLabel: "Export customers",
  emptyTitle: "No customers here",
  emptyBody: "Customers matching this view will appear here.",
};

export const EXPENSES_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Expenses",
  sectionLabel: "Expenses",
  title: "Expenses",
  subtitle: ACCOUNTING_NAV_PAGE_SUBTITLES["/expenses"],
  defaultTabId: "review",
  tabs: [
    { id: "all", label: "All", panelId: "expenses-panel-all" },
    { id: "review", label: "To review", panelId: "expenses-panel-review" },
    { id: "approved", label: "Approved", panelId: "expenses-panel-approved" },
    { id: "paid", label: "Paid", panelId: "expenses-panel-paid" },
  ],
  columns: [
    { id: "date", label: "Date" },
    { id: "supplier", label: "Supplier" },
    { id: "category", label: "Category" },
    { id: "reference", label: "Reference" },
    { id: "status", label: "Status" },
    { id: "total", label: "Total", align: "right" },
  ],
  rows: [
    { id: "exp-01", tabIds: tabs("review"), cells: { date: date(1), supplier: "Booker Wholesale", category: "Cost of goods", reference: "RCP-4472", status: "To review", total: money(412.9) } },
    { id: "exp-02", tabIds: tabs("review"), cells: { date: date(1), supplier: "Packaging Hub Ltd", category: "Packaging", reference: "RCP-4471", status: "To review", total: money(188.4) } },
    { id: "exp-03", tabIds: tabs("review"), cells: { date: date(2), supplier: "City Office Direct", category: "Office expenses", reference: "RCP-4468", status: "To review", total: money(24.99) } },
    { id: "exp-04", tabIds: tabs("review"), cells: { date: date(3), supplier: "Dairy Fresh Ltd", category: "Cost of goods", reference: "RCP-4464", status: "To review", total: money(62.4) } },
    { id: "exp-05", tabIds: tabs("approved"), cells: { date: date(4), supplier: "Flour & Grain Co", category: "Ingredients", reference: "PI-9184", status: "Approved", total: money(420) } },
    { id: "exp-06", tabIds: tabs("approved"), cells: { date: date(5), supplier: "British Gas", category: "Utilities", reference: "BG-88412", status: "Approved", total: money(214.18) } },
    { id: "exp-07", tabIds: tabs("approved"), cells: { date: date(6), supplier: "Pack & Wrap Supplies", category: "Packaging", reference: "PW-2218", status: "Approved", total: money(138.5) } },
    { id: "exp-08", tabIds: tabs("approved"), cells: { date: date(7), supplier: "Anderton Fuels", category: "Vehicle expenses", reference: "AF-7712", status: "Approved", total: money(96.75) } },
    { id: "exp-09", tabIds: tabs("paid"), cells: { date: date(9), supplier: "Sage Business Cloud", category: "Software", reference: "SBC-0826", status: "Paid", total: money(79) } },
    { id: "exp-10", tabIds: tabs("paid"), cells: { date: date(11), supplier: "London Borough of Lambeth", category: "Business rates", reference: "BR-0826", status: "Paid", total: money(680) } },
    { id: "exp-11", tabIds: tabs("paid"), cells: { date: date(12), supplier: "Thames Water", category: "Utilities", reference: "TW-61004", status: "Paid", total: money(84.62) } },
    { id: "exp-12", tabIds: tabs("paid"), cells: { date: date(14), supplier: "Dairy Direct Ltd", category: "Ingredients", reference: "DD-7718", status: "Paid", total: money(186.4) } },
    { id: "exp-13", tabIds: tabs("paid"), cells: { date: date(16), supplier: "OvenCare London", category: "Repairs", reference: "OC-3410", status: "Paid", total: money(245) } },
    { id: "exp-14", tabIds: tabs("paid"), cells: { date: date(18), supplier: "Metro Cleaning Services", category: "Cleaning", reference: "MCS-8092", status: "Paid", total: money(132) } },
    { id: "exp-15", tabIds: tabs("paid"), cells: { date: date(21), supplier: "EE Business", category: "Telephone", reference: "EE-2608", status: "Paid", total: money(58.8) } },
    { id: "exp-16", tabIds: tabs("approved"), cells: { date: date(8), supplier: "Safe & Sound Fire Protection", category: "Health and safety", reference: "SSF-1182", status: "Approved", total: money(310) } },
  ],
  primaryActionLabel: "New expense",
  secondaryActionLabel: "Recurring expenses",
  menuAriaLabel: "More expense actions",
  menuActions: ["Import expenses", "Export expenses", "Expense settings"],
  searchAriaLabel: "Search expenses",
  filterAriaLabel: "Filter expenses",
  settingsAriaLabel: "Expense table settings",
  emptyTitle: "No expenses here",
  emptyBody: "Expenses matching this view will appear here.",
};

export const SUPPLIERS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Suppliers",
  sectionLabel: "Expenses",
  title: "Suppliers",
  subtitle: ACCOUNTING_NAV_PAGE_SUBTITLES["/suppliers"],
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "suppliers-panel-all" },
    { id: "active", label: "Active", panelId: "suppliers-panel-active" },
    { id: "owed", label: "Owed", panelId: "suppliers-panel-owed" },
    { id: "archived", label: "Archived", panelId: "suppliers-panel-archived" },
  ],
  columns: [
    { id: "supplier", label: "Supplier" },
    { id: "contact", label: "Primary contact" },
    { id: "category", label: "Category" },
    { id: "lastBill", label: "Last bill" },
    { id: "billsDue", label: "Bills due", align: "right" },
    { id: "amountOwed", label: "Amount owed", align: "right" },
  ],
  rows: [
    { id: "sup-01", tabIds: tabs("active", "owed"), cells: { supplier: "Booker Wholesale", contact: "Accounts team", category: "Ingredients", lastBill: date(1), billsDue: "2", amountOwed: money(412.9) } },
    { id: "sup-02", tabIds: tabs("active", "owed"), cells: { supplier: "Flour & Grain Co", contact: "David King", category: "Ingredients", lastBill: date(4), billsDue: "1", amountOwed: money(420) } },
    { id: "sup-03", tabIds: tabs("active", "owed"), cells: { supplier: "Packaging Hub Ltd", contact: "Olivia Brooks", category: "Packaging", lastBill: date(1), billsDue: "1", amountOwed: money(188.4) } },
    { id: "sup-04", tabIds: tabs("active", "owed"), cells: { supplier: "British Gas", contact: "Business support", category: "Utilities", lastBill: date(5), billsDue: "1", amountOwed: money(214.18) } },
    { id: "sup-05", tabIds: tabs("active"), cells: { supplier: "Sage Business Cloud", contact: "Billing team", category: "Software", lastBill: date(9), billsDue: "0", amountOwed: money(0) } },
    { id: "sup-06", tabIds: tabs("active", "owed"), cells: { supplier: "Anderton Fuels", contact: "Martin Shaw", category: "Vehicle expenses", lastBill: date(7), billsDue: "1", amountOwed: money(96.75) } },
    { id: "sup-07", tabIds: tabs("active", "owed"), cells: { supplier: "Dairy Direct Ltd", contact: "Rachel Young", category: "Ingredients", lastBill: date(12), billsDue: "1", amountOwed: money(186.4) } },
    { id: "sup-08", tabIds: tabs("active", "owed"), cells: { supplier: "Pack & Wrap Supplies", contact: "Callum Price", category: "Packaging", lastBill: date(6), billsDue: "1", amountOwed: money(138.5) } },
    { id: "sup-09", tabIds: tabs("active"), cells: { supplier: "Thames Water", contact: "Business accounts", category: "Utilities", lastBill: date(12), billsDue: "0", amountOwed: money(0) } },
    { id: "sup-10", tabIds: tabs("active"), cells: { supplier: "OvenCare London", contact: "Chris Martin", category: "Repairs", lastBill: date(13), billsDue: "0", amountOwed: money(0) } },
    { id: "sup-11", tabIds: tabs("active"), cells: { supplier: "Metro Cleaning Services", contact: "Fatima Ali", category: "Cleaning", lastBill: date(18), billsDue: "0", amountOwed: money(0) } },
    { id: "sup-12", tabIds: tabs("active"), cells: { supplier: "EE Business", contact: "Business support", category: "Telephone", lastBill: date(21), billsDue: "0", amountOwed: money(0) } },
    { id: "sup-13", tabIds: tabs("active", "owed"), cells: { supplier: "Safe & Sound Fire Protection", contact: "Nina Hughes", category: "Health and safety", lastBill: date(8), billsDue: "1", amountOwed: money(310) } },
    { id: "sup-14", tabIds: tabs("active"), cells: { supplier: "City Office Direct", contact: "Ben Murphy", category: "Office expenses", lastBill: date(2), billsDue: "0", amountOwed: money(0) } },
    { id: "sup-15", tabIds: tabs("archived"), cells: { supplier: "Borough Linen Hire", contact: "Former account", category: "Laundry", lastBill: date(196), billsDue: "0", amountOwed: money(0) } },
    { id: "sup-16", tabIds: tabs("archived"), cells: { supplier: "South London Printworks", contact: "Former account", category: "Marketing", lastBill: date(284), billsDue: "0", amountOwed: money(0) } },
  ],
  primaryActionLabel: "New supplier",
  secondaryActionLabel: "Supplier payments",
  menuAriaLabel: "More supplier actions",
  menuActions: ["Import suppliers", "Export suppliers", "Supplier settings"],
  searchAriaLabel: "Search suppliers",
  filterAriaLabel: "Filter suppliers",
  settingsAriaLabel: "Supplier table settings",
  emptyTitle: "No suppliers here",
  emptyBody: "Suppliers matching this view will appear here.",
};

export const EMPLOYEES_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Employees",
  sectionLabel: "Payroll",
  title: "Employees",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "employees-panel-all" },
    { id: "active", label: "Active", panelId: "employees-panel-active" },
    { id: "leave", label: "On leave", panelId: "employees-panel-leave" },
    { id: "leavers", label: "Leavers", panelId: "employees-panel-leavers" },
  ],
  columns: [
    { id: "employee", label: "Employee" },
    { id: "role", label: "Role" },
    { id: "department", label: "Department" },
    { id: "startDate", label: "Start date" },
    { id: "payFrequency", label: "Pay frequency" },
    { id: "monthlyGross", label: "Monthly gross", align: "right" },
  ],
  rows: [
    { id: "emp-01", tabIds: tabs("active"), cells: { employee: "Rose Hudson", role: "Managing director", department: "Leadership", startDate: date(2280), payFrequency: "Monthly", monthlyGross: money(4200) } },
    { id: "emp-02", tabIds: tabs("active"), cells: { employee: "Priya Patel", role: "Bakery manager", department: "Operations", startDate: date(1420), payFrequency: "Monthly", monthlyGross: money(3100) } },
    { id: "emp-03", tabIds: tabs("active", "leave"), cells: { employee: "Marcus Reid", role: "Head baker", department: "Production", startDate: date(1324), payFrequency: "Monthly", monthlyGross: money(2950) } },
    { id: "emp-04", tabIds: tabs("active"), cells: { employee: "Sophie Turner", role: "Pastry chef", department: "Production", startDate: date(884), payFrequency: "Monthly", monthlyGross: money(2640) } },
    { id: "emp-05", tabIds: tabs("active"), cells: { employee: "Daniel Okafor", role: "Baker", department: "Production", startDate: date(712), payFrequency: "Monthly", monthlyGross: money(2480) } },
    { id: "emp-06", tabIds: tabs("active"), cells: { employee: "Aisha Rahman", role: "Café supervisor", department: "Retail", startDate: date(654), payFrequency: "Monthly", monthlyGross: money(2425) } },
    { id: "emp-07", tabIds: tabs("active", "leave"), cells: { employee: "Tom Williams", role: "Barista", department: "Retail", startDate: date(542), payFrequency: "Monthly", monthlyGross: money(2160) } },
    { id: "emp-08", tabIds: tabs("active"), cells: { employee: "Grace Chen", role: "Barista", department: "Retail", startDate: date(468), payFrequency: "Monthly", monthlyGross: money(2160) } },
    { id: "emp-09", tabIds: tabs("active"), cells: { employee: "Ellie Brown", role: "Accounts assistant", department: "Finance", startDate: date(396), payFrequency: "Monthly", monthlyGross: money(2380) } },
    { id: "emp-10", tabIds: tabs("active"), cells: { employee: "Liam Jones", role: "Delivery driver", department: "Operations", startDate: date(334), payFrequency: "Monthly", monthlyGross: money(2250) } },
    { id: "emp-11", tabIds: tabs("active"), cells: { employee: "Maya Singh", role: "Bakery assistant", department: "Production", startDate: date(248), payFrequency: "Monthly", monthlyGross: money(2050) } },
    { id: "emp-12", tabIds: tabs("active"), cells: { employee: "Jack Evans", role: "Bakery assistant", department: "Production", startDate: date(184), payFrequency: "Monthly", monthlyGross: money(2050) } },
    { id: "emp-13", tabIds: tabs("active"), cells: { employee: "Nadia Hussain", role: "Marketing coordinator", department: "Marketing", startDate: date(95), payFrequency: "Monthly", monthlyGross: money(2550) } },
    { id: "emp-14", tabIds: tabs("leavers"), cells: { employee: "Oliver Mason", role: "Former baker", department: "Production", startDate: date(920), payFrequency: "Monthly", monthlyGross: money(0) } },
  ],
  primaryActionLabel: "New employee",
  secondaryActionLabel: "Payroll settings",
  menuAriaLabel: "More employee actions",
  menuActions: ["Import employees", "Export employees", "Employee settings"],
  searchAriaLabel: "Search employees",
  filterAriaLabel: "Filter employees",
  settingsAriaLabel: "Employee table settings",
  emptyTitle: "No employees here",
  emptyBody: "Employees matching this view will appear here.",
};
