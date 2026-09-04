// MOCK DATA — replace with real API responses

export const RECURRING_INVOICES_PAGE = {
  sectionLabel: "Sales",
  title: "Recurring invoices",
  createLabel: "New schedule",
} as const;

export type RecurringInvoiceItem = {
  id: string;
  customer: string;
  description: string;
  frequency: string;
  nextDate: string;
  amountGbp: number;
  status: "Active" | "Paused";
};

export const RECURRING_INVOICE_LIST: RecurringInvoiceItem[] = [
  {
    id: "rec-1",
    customer: "Greenwich Deli Co",
    description: "Weekly sandwich platters",
    frequency: "Weekly on Monday",
    nextDate: "01 Sep 2026",
    amountGbp: 312.0,
    status: "Active",
  },
  {
    id: "rec-2",
    customer: "Canny Cakes Ltd",
    description: "Pastry standing order",
    frequency: "Monthly on the 1st",
    nextDate: "01 Sep 2026",
    amountGbp: 523.14,
    status: "Active",
  },
  {
    id: "rec-3",
    customer: "Southbank Coffee Co",
    description: "Counter bread delivery",
    frequency: "Every 2 weeks",
    nextDate: "08 Sep 2026",
    amountGbp: 156.75,
    status: "Paused",
  },
];
