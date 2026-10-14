// MOCK DATA — replace with real API responses

import {
  INVOICE_LIFECYCLE_LABELS,
  INVOICE_LIST,
  type InvoiceListItem,
} from "./invoicesPageData";
import { MONTH_NAMES_SHORT, formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

/**
 * Customer records behind the Customers list and the customer detail page.
 * Every figure (outstanding, overdue, ageing, sales) is derived from invoices
 * so the list row and the detail page can never disagree.
 */

export type CustomerInvoiceStatus = "draft" | "outstanding" | "overdue" | "paid" | "voided";

export type CustomerInvoice = {
  id: string;
  number: string;
  issuedDaysAgo: number;
  dueDaysAgo: number;
  paidDaysAgo?: number;
  totalPence: number;
  outstandingPence: number;
  status: CustomerInvoiceStatus;
  statusLabel: string;
  daysOverdue?: number;
  /** Set when the invoice exists in the Invoices workspace and can be opened. */
  detailPath?: string;
};

export type AgeingBucketId = "current" | "1-30" | "31-60" | "61+";

export type AgeingBucket = {
  id: AgeingBucketId;
  label: string;
  pence: number;
};

type CustomerProfileSeed = {
  id: string;
  name: string;
  /** Name used on invoices when it differs from the account name. */
  invoiceName?: string;
  reference: string;
  contactName: string;
  email: string;
  phone: string;
  addressLines: string[];
  vatNumber?: string;
  archived?: boolean;
  creditLimitPence: number;
  paymentTermsDays: number;
  /** Lifetime invoiced (excluding drafts and voids). Older paid history fills the gap. */
  lifetimeSalesPence: number;
  /** Days ago the generated paid history starts when there are no live invoices. */
  historyStartsDaysAgo?: number;
  addedDaysAgo?: number;
};

export type CustomerRecord = CustomerProfileSeed & {
  invoices: CustomerInvoice[];
  outstandingPence: number;
  overduePence: number;
  openInvoiceCount: number;
  overdueInvoiceCount: number;
  oldestOverdueDays: number;
  ageing: AgeingBucket[];
  salesThisYearPence: number;
  lastInvoiceDaysAgo?: number;
  lastPayment?: { pence: number; daysAgo: number };
  averageDaysToPay?: number;
  customerSinceDaysAgo: number;
};

const CUSTOMER_PROFILES: CustomerProfileSeed[] = [
  { id: "cus-01", name: "Canny Cakes Ltd", reference: "CANNY001", contactName: "Mia Collins", email: "mia@cannycakes.co.uk", phone: "020 7946 0321", addressLines: ["14 Bermondsey Street", "London", "SE1 3TQ"], vatNumber: "GB 284 6619 03", creditLimitPence: 100000, paymentTermsDays: 14, lifetimeSalesPence: 894064 },
  { id: "cus-02", name: "Greenfield Café", reference: "GREEN001", contactName: "Amira Khan", email: "amira@greenfieldcafe.co.uk", phone: "020 7946 0784", addressLines: ["3 Brockley Rise", "London", "SE23 1JN"], creditLimitPence: 250000, paymentTermsDays: 14, lifetimeSalesPence: 721590, historyStartsDaysAgo: 8 },
  { id: "cus-03", name: "Riverside Bistro", reference: "RIVER001", contactName: "Oscar Webb", email: "oscar@riversidebistro.co.uk", phone: "020 7946 0112", addressLines: ["22 Hays Lane", "London", "SE1 2HB"], vatNumber: "GB 771 2093 48", creditLimitPence: 500000, paymentTermsDays: 14, lifetimeSalesPence: 1248025 },
  { id: "cus-04", name: "Harvest Kitchen", reference: "HARVE001", contactName: "Leah Morgan", email: "leah@harvestkitchen.co.uk", phone: "020 7946 0459", addressLines: ["61 Lordship Lane", "London", "SE22 8EP"], creditLimitPence: 300000, paymentTermsDays: 14, lifetimeSalesPence: 936480 },
  { id: "cus-05", name: "Flour Power Ltd", reference: "FLOUR001", contactName: "Theo Grant", email: "theo@flourpower.co.uk", phone: "020 7946 0906", addressLines: ["8 Bellenden Road", "London", "SE15 4RF"], vatNumber: "GB 390 1182 67", creditLimitPence: 200000, paymentTermsDays: 14, lifetimeSalesPence: 584015 },
  { id: "cus-06", name: "Southbank Coffee Co", reference: "SOUTH001", contactName: "Priya Shah", email: "priya@southbankcoffee.co.uk", phone: "020 7946 0233", addressLines: ["Unit 4, Gabriel's Wharf", "London", "SE1 9PP"], creditLimitPence: 150000, paymentTermsDays: 14, lifetimeSalesPence: 432860 },
  { id: "cus-07", name: "Peckham Provisions", reference: "PECKH001", contactName: "Jacob Bell", email: "jacob@peckhamprovisions.co.uk", phone: "020 7946 0577", addressLines: ["133 Rye Lane", "London", "SE15 4ST"], vatNumber: "GB 552 8014 21", creditLimitPence: 300000, paymentTermsDays: 14, lifetimeSalesPence: 1052020 },
  { id: "cus-08", name: "Battersea Brunch House", reference: "BATTE001", contactName: "Holly Reed", email: "holly@batterseabrunch.co.uk", phone: "020 7946 0648", addressLines: ["45 Northcote Road", "London", "SW11 1NJ"], creditLimitPence: 100000, paymentTermsDays: 14, lifetimeSalesPence: 378945 },
  { id: "cus-09", name: "Clapham Common Café", reference: "CLAPH001", contactName: "Daniel Wu", email: "daniel@claphamcommoncafe.co.uk", phone: "020 7946 0391", addressLines: ["2 The Pavement", "London", "SW4 0HY"], creditLimitPence: 250000, paymentTermsDays: 14, lifetimeSalesPence: 664210 },
  { id: "cus-10", name: "Canary Wharf Catering & Events Group", invoiceName: "Canary Wharf Catering", reference: "CANAR001", contactName: "Sofia Clarke", email: "accounts@cwcatering.co.uk", phone: "020 7946 0820", addressLines: ["Level 12, 25 Canada Square", "London", "E14 5LQ"], vatNumber: "GB 118 4420 96", creditLimitPence: 1000000, paymentTermsDays: 14, lifetimeSalesPence: 1842600 },
  { id: "cus-11", name: "Whisk & Whip", reference: "WHISK001", contactName: "Ellie Turner", email: "ellie@whiskandwhip.co.uk", phone: "020 7946 0165", addressLines: ["9 Atlantic Road", "London", "SW9 8HX"], creditLimitPence: 100000, paymentTermsDays: 14, lifetimeSalesPence: 318875 },
  { id: "cus-12", name: "The Cookie Jar", reference: "COOKI001", contactName: "Noah Evans", email: "noah@thecookiejar.co.uk", phone: "020 7946 0702", addressLines: ["27 Tooting High Street", "London", "SW17 0RJ"], creditLimitPence: 100000, paymentTermsDays: 14, lifetimeSalesPence: 274530 },
  { id: "cus-13", name: "Savory Sweets", reference: "SAVOR001", contactName: "Ava Roberts", email: "ava@savorysweets.co.uk", phone: "020 7946 0948", addressLines: ["70 Camberwell Church Street", "London", "SE5 8QZ"], creditLimitPence: 150000, paymentTermsDays: 14, lifetimeSalesPence: 496000 },
  { id: "cus-14", name: "Belmont Kitchens", reference: "BELMO001", contactName: "Jamie Patel", email: "jamie@belmontkitchens.co.uk", phone: "020 8496 0274", addressLines: ["18 Belmont Hill", "London", "SE13 5BD"], vatNumber: "GB 640 3357 12", creditLimitPence: 250000, paymentTermsDays: 30, lifetimeSalesPence: 739550, historyStartsDaysAgo: 42 },
  { id: "cus-15", name: "Camden Pantry", reference: "CAMDE001", contactName: "Grace Foster", email: "grace@camdenpantry.co.uk", phone: "020 7946 0533", addressLines: ["31 Parkway", "London", "NW1 7PN"], archived: true, creditLimitPence: 100000, paymentTermsDays: 14, lifetimeSalesPence: 184020, historyStartsDaysAgo: 188 },
  { id: "cus-16", name: "Soho Supper Club", reference: "SOHOS001", contactName: "Ethan Cooper", email: "ethan@sohosupperclub.co.uk", phone: "020 7946 0817", addressLines: ["12 Greek Street", "London", "W1D 4DL"], archived: true, creditLimitPence: 100000, paymentTermsDays: 14, lifetimeSalesPence: 92075, historyStartsDaysAgo: 254 },
  { id: "cus-17", name: "Ainsley Technology Ltd", reference: "AINSLEY001", contactName: "Noah Wilson", email: "noah.wilson@ainsleytech.co.uk", phone: "01632 960215", addressLines: ["126 Beacon Road", "Exeter", "EX1 2LU"], creditLimitPence: 145500, paymentTermsDays: 90, lifetimeSalesPence: 0, addedDaysAgo: 12 },
];

const AGEING_BUCKETS: readonly { id: AgeingBucketId; label: string }[] = [
  { id: "current", label: "Not yet due" },
  { id: "1-30", label: "1–30 days" },
  { id: "31-60", label: "31–60 days" },
  { id: "61+", label: "Over 60 days" },
];

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function formatPence(pence: number): string {
  return gbp.format(pence / 100);
}

export function formatDaysAgo(daysAgo: number): string {
  return formatDDMMMYYYY(mockDaysAgo(daysAgo));
}

export function formatMonthYearDaysAgo(daysAgo: number): string {
  const date = mockDaysAgo(daysAgo);
  return `${MONTH_NAMES_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

function daysAgoFromLabel(label: string): number {
  const [day, month, year] = label.split(" ");
  const date = new Date(Number(year), MONTH_NAMES_SHORT.indexOf(month as never), Number(day));
  return Math.round((mockDaysAgo(0).getTime() - date.getTime()) / 86_400_000);
}

const STATUS_BY_TAB: Record<InvoiceListItem["status"], CustomerInvoiceStatus> = {
  drafts: "draft",
  outstanding: "outstanding",
  overdue: "overdue",
  paid: "paid",
  voided: "voided",
};

function fromWorkspaceInvoice(invoice: InvoiceListItem): CustomerInvoice {
  return {
    id: invoice.id,
    number: invoice.number,
    issuedDaysAgo: daysAgoFromLabel(invoice.invoiceDate),
    dueDaysAgo: daysAgoFromLabel(invoice.dueDate),
    paidDaysAgo: invoice.paidDate ? daysAgoFromLabel(invoice.paidDate) : undefined,
    totalPence: Math.round(invoice.totalGbp * 100),
    outstandingPence: Math.round(invoice.outstandingGbp * 100),
    status: STATUS_BY_TAB[invoice.status],
    statusLabel: INVOICE_LIFECYCLE_LABELS[invoice.lifecycleStatus],
    daysOverdue: invoice.daysOverdue,
    detailPath: invoice.detailPath,
  };
}

/** Deterministic 0–1 value so generated history is stable between reloads. */
function seededUnit(seed: number): number {
  const value = Math.sin(seed * 9301 + 49297) * 233280;
  return value - Math.floor(value);
}

/**
 * PROTOTYPE: older paid invoices are generated to reach each customer's
 * lifetime sales figure — a real API would return the full ledger.
 */
function buildPaidHistory(
  profile: CustomerProfileSeed,
  profileIndex: number,
  remainingPence: number,
  startsDaysAgo: number,
): CustomerInvoice[] {
  if (remainingPence <= 0) return [];

  const count = Math.min(24, Math.max(1, Math.round(remainingPence / 45_000)));
  const weights = Array.from({ length: count }, (_, i) => 0.7 + seededUnit(profileIndex * 31 + i) * 0.6);
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  const amounts = weights.map((weight) => Math.round((remainingPence * weight) / weightTotal));
  amounts[count - 1] = remainingPence - amounts.slice(0, -1).reduce((sum, amount) => sum + amount, 0);

  let issuedDaysAgo = startsDaysAgo;
  return amounts.map((totalPence, i) => {
    if (i > 0) issuedDaysAgo += 21 + Math.round(seededUnit(profileIndex * 17 + i) * 14);
    const payDelay = 8 + Math.round(seededUnit(profileIndex * 13 + i) * 14);
    const number = `SI-${1900 - profileIndex * 30 - i}`;
    return {
      id: `${profile.id}-history-${i}`,
      number,
      issuedDaysAgo,
      dueDaysAgo: issuedDaysAgo - profile.paymentTermsDays,
      paidDaysAgo: Math.max(1, issuedDaysAgo - payDelay),
      totalPence,
      outstandingPence: 0,
      status: "paid",
      statusLabel: INVOICE_LIFECYCLE_LABELS.paid,
    };
  });
}

function ageingBucketFor(invoice: CustomerInvoice): AgeingBucketId {
  const days = invoice.daysOverdue ?? 0;
  if (invoice.status !== "overdue" || days <= 0) return "current";
  if (days <= 30) return "1-30";
  if (days <= 60) return "31-60";
  return "61+";
}

function countsTowardSales(invoice: CustomerInvoice) {
  return invoice.status !== "draft" && invoice.status !== "voided";
}

function buildCustomerRecord(profile: CustomerProfileSeed, profileIndex: number): CustomerRecord {
  const invoiceName = profile.invoiceName ?? profile.name;
  const live = INVOICE_LIST.filter((invoice) => invoice.customer === invoiceName).map(fromWorkspaceInvoice);
  const liveSalesPence = live.filter(countsTowardSales).reduce((sum, invoice) => sum + invoice.totalPence, 0);
  const oldestLive = Math.max(0, ...live.map((invoice) => invoice.issuedDaysAgo));
  const historyStart = live.length ? oldestLive + 24 : (profile.historyStartsDaysAgo ?? 30);
  const history = buildPaidHistory(profile, profileIndex, profile.lifetimeSalesPence - liveSalesPence, historyStart);
  const invoices = [...live, ...history].sort((a, b) => a.issuedDaysAgo - b.issuedDaysAgo);

  const open = invoices.filter((invoice) => invoice.outstandingPence > 0 && countsTowardSales(invoice));
  const overdue = open.filter((invoice) => invoice.status === "overdue");
  const paid = invoices.filter((invoice) => invoice.paidDaysAgo !== undefined);
  const latestPaid = [...paid].sort((a, b) => (a.paidDaysAgo ?? 0) - (b.paidDaysAgo ?? 0))[0];
  const sales = invoices.filter(countsTowardSales);
  const startOfYearDaysAgo = daysAgoFromLabel(`01 Jan ${mockDaysAgo(0).getFullYear()}`);

  return {
    ...profile,
    invoices,
    outstandingPence: open.reduce((sum, invoice) => sum + invoice.outstandingPence, 0),
    overduePence: overdue.reduce((sum, invoice) => sum + invoice.outstandingPence, 0),
    openInvoiceCount: open.length,
    overdueInvoiceCount: overdue.length,
    oldestOverdueDays: Math.max(0, ...overdue.map((invoice) => invoice.daysOverdue ?? 0)),
    ageing: AGEING_BUCKETS.map((bucket) => ({
      ...bucket,
      pence: open
        .filter((invoice) => ageingBucketFor(invoice) === bucket.id)
        .reduce((sum, invoice) => sum + invoice.outstandingPence, 0),
    })),
    salesThisYearPence: sales
      .filter((invoice) => invoice.issuedDaysAgo <= startOfYearDaysAgo)
      .reduce((sum, invoice) => sum + invoice.totalPence, 0),
    lastInvoiceDaysAgo: sales[0]?.issuedDaysAgo,
    lastPayment: latestPaid
      ? { pence: latestPaid.totalPence, daysAgo: latestPaid.paidDaysAgo ?? 0 }
      : undefined,
    averageDaysToPay: paid.length
      ? Math.round(
          paid.reduce((sum, invoice) => sum + (invoice.issuedDaysAgo - (invoice.paidDaysAgo ?? 0)), 0) /
            paid.length,
        )
      : undefined,
    customerSinceDaysAgo: invoices.length
      ? invoices[invoices.length - 1].issuedDaysAgo + 14
      : (profile.addedDaysAgo ?? 0),
  };
}

export const CUSTOMER_RECORDS: CustomerRecord[] = CUSTOMER_PROFILES.map(buildCustomerRecord);

export function getCustomerRecord(customerId: string): CustomerRecord | undefined {
  return CUSTOMER_RECORDS.find((customer) => customer.id === customerId);
}

export function getCustomerActivityPath(customerId: string): string {
  return `/customers/${customerId}/activity`;
}

/** Smallest `issuedDaysAgo` is the most recent invoice. */
export function sortCustomerInvoicesByRecency(
  invoices: readonly CustomerInvoice[],
): CustomerInvoice[] {
  return [...invoices].sort((left, right) => left.issuedDaysAgo - right.issuedDaysAgo);
}

export function getRecentCustomerInvoices(
  invoices: readonly CustomerInvoice[],
  limit = 5,
): CustomerInvoice[] {
  return sortCustomerInvoicesByRecency(invoices).slice(0, limit);
}

/** Invoices store the customer as a display name — match it back to a record. */
export function getCustomerIdForInvoice(invoiceCustomerName: string): string | undefined {
  return CUSTOMER_PROFILES.find(
    (profile) => (profile.invoiceName ?? profile.name) === invoiceCustomerName,
  )?.id;
}

export const CUSTOMER_INVOICE_TABS = [
  { id: "all", label: "All", panelId: "customer-invoices-all" },
  { id: "outstanding", label: "Outstanding", panelId: "customer-invoices-outstanding" },
  { id: "overdue", label: "Overdue", panelId: "customer-invoices-overdue" },
  { id: "paid", label: "Paid", panelId: "customer-invoices-paid" },
] as const;

export type CustomerInvoiceTabId = (typeof CUSTOMER_INVOICE_TABS)[number]["id"];

export function filterCustomerInvoices(
  invoices: readonly CustomerInvoice[],
  tabId: CustomerInvoiceTabId,
): CustomerInvoice[] {
  if (tabId === "all") return [...invoices];
  if (tabId === "paid") return invoices.filter((invoice) => invoice.status === "paid");
  if (tabId === "overdue") return invoices.filter((invoice) => invoice.status === "overdue");
  return invoices.filter((invoice) => invoice.outstandingPence > 0 && countsTowardSales(invoice));
}
