import { BANKING_PAGES } from "./bankAccountsData";

/** Page subtitles for the Accounting rail app (Accounts nav) — plain guidance under each heading. */
export const ACCOUNTING_NAV_PAGE_SUBTITLES = {
  "/invoices": "Create, send and track customer invoices until they are paid.",
  "/quotes": "Send quotes to customers and convert them to invoices when accepted.",
  "/payments": "Track customer payments and payment links in one place.",
  "/customers": "View customer balances, contacts and sales history in one place.",
  "/expenses": "Record, review and approve business expenses from your team.",
  "/bills": "Upload, review and pay supplier bills before their due dates.",
  "/suppliers": "Manage supplier details and track what you owe at a glance.",
  "/bank/accounts": BANKING_PAGES.accountsSubtitle,
  "/bank/transactions": BANKING_PAGES.transactionsSubtitle,
  "/feed": "Your agents surface what matters first — review or complete items in the feed.",
  "/reports": "Run standard reports and export your latest financial figures.",
  "/purchases/drafts": "Finish and submit purchase documents before they are recorded.",
  "/purchases/credit-notes": "Issue and track supplier credit notes against purchase invoices.",
  "/contacts/charities": "Keep charity and donation contacts separate for reporting and gift aid.",
  "/items/products": "Manage products you buy and sell, including pricing and stock details.",
  "/items/services": "Manage services you offer, including rates and descriptions.",
  "/tax": "See tax obligations, returns and compliance tasks in one place.",
  "/vat": "Prepare and submit VAT returns with everything HMRC needs.",
  "/tax/income-tax": "Review obligations and complete Income Tax updates for HMRC.",
  "/tax/cis": "Track CIS deductions and submit contractor returns to HMRC.",
} as const;

export function getAccountingNavPageSubtitle(pathname: string): string | undefined {
  return ACCOUNTING_NAV_PAGE_SUBTITLES[
    pathname as keyof typeof ACCOUNTING_NAV_PAGE_SUBTITLES
  ];
}
