// MOCK DATA — replace with real API responses

import { ACCOUNTING_NAV_PAGE_SUBTITLES } from "./accountingNavPagesData";
import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

/** Tabs on the Bills overview — mirrors a typical AP bills funnel. */
export const BILLS_TABS = [
  { id: "overview", label: "Overview", panelId: "bills-panel-overview" },
  { id: "drafts", label: "Drafts", panelId: "bills-panel-drafts" },
  { id: "for-approval", label: "For approval", panelId: "bills-panel-for-approval" },
  { id: "for-payment", label: "For payment", panelId: "bills-panel-for-payment" },
  { id: "history", label: "History", panelId: "bills-panel-history" },
] as const;

export type BillsTabId = (typeof BILLS_TABS)[number]["id"];
export type BillsListTabId = Exclude<BillsTabId, "overview">;

export const BILLS_LIST_TAB_IDS: BillsListTabId[] = [
  "drafts",
  "for-approval",
  "for-payment",
  "history",
];

export type BillListItem = {
  id: string;
  reference: string;
  supplier: string;
  billDate: string;
  dueDate: string;
  paidDate?: string;
  totalGbp: number;
  state: string;
  approvalOwner?: string;
  status: BillsListTabId;
};

export const BILLS_LIST_PAGE_SIZE = 10;

export const BILLS_LIST_PAGE_SIZE_OPTIONS = [10, 25, 50, 100].map((size) => ({
  id: String(size),
  name: size,
}));

export const BILLS_PAGE = {
  sectionLabel: "Expenses",
  title: "Bills",
  subtitle: ACCOUNTING_NAV_PAGE_SUBTITLES["/bills"],
  createLabel: "Create bill",
  recurringLabel: "Recurring bills",
  upload: {
    title: "Upload invoices from your computer",
    subtitle: "We'll extract the information to create a draft bill, no data entry needed",
    dropTitle: "Drop invoices here or click to upload",
    dropHint: "Accepts PDF, PNG, or JPG, up to 50 MB per file",
    sampleLabel: "Try a sample invoice",
    accept: ".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg",
    maxSizeLabel: "50 MB",
  },
  altMethodsTitle: "Or add invoices another way",
  /** Realistic AP inbox for Rose & Rye — swap for org-specific address in production. */
  forwardEmail: "roseandrye@ap.sage.com",
} as const;

export const BILLS_ALT_METHODS = [
  {
    id: "email",
    title: `Forward invoices to ${BILLS_PAGE.forwardEmail}`,
    action: "Copy email",
    actionId: "copy-email" as const,
  },
  {
    id: "spreadsheet",
    title: "Create bills via spreadsheet",
    action: "Upload",
    actionId: "upload-spreadsheet" as const,
  },
  {
    id: "mobile-app",
    title: "Get the companion mobile app",
    action: "Get the app",
    actionId: "get-mobile-app" as const,
  },
] as const;

export const BILLS_EMPTY_TAB_COPY: Record<Exclude<BillsTabId, "overview">, { title: string; body: string }> = {
  drafts: {
    title: "No draft bills yet",
    body: "Upload an invoice or create a bill to see drafts here.",
  },
  "for-approval": {
    title: "Nothing waiting for approval",
    body: "Bills that need a second look will show up in this queue.",
  },
  "for-payment": {
    title: "No bills ready for payment",
    body: "Approved bills ready to pay will appear here.",
  },
  history: {
    title: "No payment history yet",
    body: "Once you pay a bill, it will be listed here for your records.",
  },
};

const BILL_SUPPLIERS = [
  { name: "Booker Wholesale", amount: 412.9 },
  { name: "Flour & Grain Co", amount: 420 },
  { name: "Packaging Hub Ltd", amount: 188.4 },
  { name: "British Gas", amount: 214.18 },
  { name: "Dairy Direct Ltd", amount: 186.4 },
  { name: "Pack & Wrap Supplies", amount: 138.5 },
  { name: "Anderton Fuels", amount: 96.75 },
  { name: "Thames Water", amount: 84.62 },
  { name: "OvenCare London", amount: 245 },
  { name: "Metro Cleaning Services", amount: 132 },
  { name: "EE Business", amount: 58.8 },
  { name: "Safe & Sound Fire Protection", amount: 310 },
  { name: "City Office Direct", amount: 24.99 },
  { name: "Sage Business Cloud", amount: 79 },
  { name: "London Borough of Lambeth", amount: 680 },
  { name: "Dairy Fresh Ltd", amount: 156.75 },
  { name: "South London Printworks", amount: 275 },
  { name: "Borough Linen Hire", amount: 164.2 },
] as const;

const APPROVERS = ["Rose Hudson", "Priya Patel", "Ellie Brown"] as const;

const draftBills: BillListItem[] = BILL_SUPPLIERS.slice(0, 13).map(
  (supplier, index) => ({
    id: `bill-draft-${index + 1}`,
    reference: `DRAFT-${1042 - index}`,
    supplier: supplier.name,
    billDate: formatDDMMMYYYY(mockDaysAgo(index)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-(14 - index))),
    totalGbp: supplier.amount,
    state: index < 4 ? "Needs details" : "Ready to review",
    status: "drafts",
  }),
);

const approvalBills: BillListItem[] = BILL_SUPPLIERS.slice(2, 14).map(
  (supplier, index) => ({
    id: `bill-approval-${index + 1}`,
    reference: `PI-${9228 - index}`,
    supplier: supplier.name,
    billDate: formatDDMMMYYYY(mockDaysAgo(index + 3)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(-(10 - index))),
    totalGbp: supplier.amount,
    state: index < 3 ? "Changes requested" : "Awaiting approval",
    approvalOwner: APPROVERS[index % APPROVERS.length],
    status: "for-approval",
  }),
);

const paymentBills: BillListItem[] = BILL_SUPPLIERS.slice(0, 14).map(
  (supplier, index) => ({
    id: `bill-payment-${index + 1}`,
    reference: `PI-${9198 - index}`,
    supplier: supplier.name,
    billDate: formatDDMMMYYYY(mockDaysAgo(index + 10)),
    dueDate: formatDDMMMYYYY(mockDaysAgo(index - 4)),
    totalGbp: supplier.amount,
    state: index > 4 ? "Overdue" : index === 4 ? "Due today" : "Due soon",
    status: "for-payment",
  }),
);

const paidBills: BillListItem[] = BILL_SUPPLIERS.map((supplier, index) => ({
  id: `bill-paid-${index + 1}`,
  reference: `PI-${9148 - index}`,
  supplier: supplier.name,
  billDate: formatDDMMMYYYY(mockDaysAgo(index + 36)),
  dueDate: formatDDMMMYYYY(mockDaysAgo(index + 22)),
  paidDate: formatDDMMMYYYY(mockDaysAgo(index + 8)),
  totalGbp: supplier.amount,
  state: "Paid",
  status: "history",
}));

export const BILLS_LIST: BillListItem[] = [
  ...draftBills,
  ...approvalBills,
  ...paymentBills,
  ...paidBills,
];

export function getBillsForTab(tabId: BillsListTabId): BillListItem[] {
  return BILLS_LIST.filter((bill) => bill.status === tabId);
}

export function formatBillGbp(amount: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
