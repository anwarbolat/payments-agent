// MOCK DATA — replace with real API responses

import {
  formatInvoiceGbp,
  getInvoicesForTab,
  INVOICE_TABS,
  type InvoiceListItem,
  type InvoiceTabId,
} from "./invoicesPageData";

export type InvoicePortfolioSegment = {
  id: InvoiceTabId;
  amountLabel: string;
  caption: string;
};

function countLabel(count: number, singular: string, pluralLabel: string) {
  return count === 1 ? `1 ${singular}` : `${count} ${pluralLabel}`;
}

function sumTotalGbp(items: readonly InvoiceListItem[]) {
  return items.reduce((total, invoice) => total + invoice.totalGbp, 0);
}

function sumOutstandingGbp(items: readonly InvoiceListItem[]) {
  return items.reduce((total, invoice) => total + invoice.outstandingGbp, 0);
}

/** Portfolio strip figures for the Invoices list (live workspace data). */
export function getInvoiceListPortfolioSummary(
  invoices: readonly InvoiceListItem[],
): InvoicePortfolioSegment[] {
  const byTab = (tabId: InvoiceTabId) => getInvoicesForTab(tabId, invoices);

  const drafts = byTab("drafts");
  const outstanding = byTab("outstanding");
  const overdue = byTab("overdue");
  const paid = byTab("paid");

  return [
    {
      id: "drafts",
      amountLabel: formatInvoiceGbp(sumTotalGbp(drafts)),
      caption: countLabel(drafts.length, "draft invoice", "draft invoices"),
    },
    {
      id: "outstanding",
      amountLabel: formatInvoiceGbp(sumOutstandingGbp(outstanding)),
      caption: countLabel(outstanding.length, "outstanding", "outstanding"),
    },
    {
      id: "overdue",
      amountLabel: formatInvoiceGbp(sumOutstandingGbp(overdue)),
      caption: countLabel(overdue.length, "overdue", "overdue"),
    },
    {
      id: "paid",
      amountLabel: formatInvoiceGbp(sumTotalGbp(paid)),
      caption: countLabel(paid.length, "paid", "paid"),
    },
  ];
}

export function invoicePortfolioTabAriaLabel(tabId: InvoiceTabId): string {
  const label = INVOICE_TABS.find((tab) => tab.id === tabId)?.label ?? tabId;
  return label.toLowerCase();
}
