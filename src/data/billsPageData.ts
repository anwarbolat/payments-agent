// MOCK DATA — replace with real API responses

/** Tabs on the Bills overview — mirrors a typical AP bills funnel. */
export const BILLS_TABS = [
  { id: "overview", label: "Overview", panelId: "bills-panel-overview" },
  { id: "drafts", label: "Drafts", panelId: "bills-panel-drafts" },
  { id: "for-approval", label: "For approval", panelId: "bills-panel-for-approval" },
  { id: "for-payment", label: "For payment", panelId: "bills-panel-for-payment" },
  { id: "history", label: "History", panelId: "bills-panel-history" },
] as const;

export type BillsTabId = (typeof BILLS_TABS)[number]["id"];

export const BILLS_PAGE = {
  title: "Bills",
  createLabel: "Create your first bill",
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
    id: "manual",
    title: "Create bills without an invoice",
    action: "New",
    actionId: "new-manual" as const,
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
