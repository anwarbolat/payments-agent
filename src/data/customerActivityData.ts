// MOCK DATA — replace with real API responses

import { formatDDMMMYYYY, mockDaysAgo, parseDDMMMYYYY } from "../utils/mockDates";
import { formatPence, type CustomerRecord } from "./customerDetailData";
import { getInvoiceActivity, type InvoiceActivityItem } from "./invoiceActivityData";
import { INVOICE_LIST } from "./invoicesPageData";

export type CustomerActivityItem = InvoiceActivityItem;

const MAX_RAIL_ITEMS = 8;

function sortNewestFirst(items: CustomerActivityItem[]): CustomerActivityItem[] {
  return items
    .map((item, index) => ({ item, index, time: parseDDMMMYYYY(item.timestamp)?.getTime() ?? 0 }))
    .sort((left, right) => right.time - left.time || right.index - left.index)
    .map(({ item }) => item);
}

/** Customer-level activity trail for the detail rail (newest first, capped for the sidebar). */
export function getCustomerActivity(customer: CustomerRecord): CustomerActivityItem[] {
  const invoiceName = customer.invoiceName ?? customer.name;
  const workspaceInvoices = INVOICE_LIST.filter((invoice) => invoice.customer === invoiceName);

  const items: CustomerActivityItem[] = [
    {
      id: `${customer.id}-opened`,
      type: "other",
      title: "Customer account opened",
      actor: "Rose Hudson",
      timestamp: formatDDMMMYYYY(mockDaysAgo(customer.customerSinceDaysAgo)),
      preview: `${customer.reference} added to your customer list.`,
    },
  ];

  if (customer.lastPayment) {
    items.push({
      id: `${customer.id}-last-payment`,
      type: "payment",
      title: "Payment received",
      actor: customer.contactName,
      timestamp: formatDDMMMYYYY(mockDaysAgo(customer.lastPayment.daysAgo)),
      preview: `${formatPence(customer.lastPayment.pence)} allocated against open invoices.`,
    });
  }

  if (customer.overdueInvoiceCount > 0) {
    items.push({
      id: `${customer.id}-statement`,
      type: "reminder",
      title: "Statement sent",
      actor: "Rose Hudson",
      timestamp: formatDDMMMYYYY(mockDaysAgo(Math.max(2, customer.oldestOverdueDays - 3))),
      preview: `Outstanding statement emailed to ${customer.email}.`,
    });
  }

  for (const invoice of workspaceInvoices) {
    for (const entry of getInvoiceActivity(invoice)) {
      items.push({
        ...entry,
        id: `${customer.id}-${entry.id}`,
      });
    }
  }

  const seen = new Set<string>();
  const deduped = items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });

  return sortNewestFirst(deduped).slice(0, MAX_RAIL_ITEMS);
}
