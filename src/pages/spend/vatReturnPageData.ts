// MOCK DATA — replace with real API responses

export type VatReturnBox = {
  box: number;
  label: string;
  amount: string;
};

export const VAT_RETURN_BOXES: VatReturnBox[] = [
  { box: 1, label: "VAT due on sales and other outputs", amount: "£24,380.00" },
  { box: 2, label: "VAT due on acquisitions from EC member states", amount: "£0.00" },
  { box: 3, label: "Total VAT due (Box 1 + Box 2)", amount: "£24,380.00" },
  { box: 4, label: "VAT reclaimed on purchases and other inputs", amount: "£8,910.00" },
  { box: 5, label: "Net VAT to pay HMRC (Box 3 − Box 4)", amount: "£15,470.00" },
  { box: 6, label: "Total value of sales and all other outputs ex VAT", amount: "£121,900.00" },
  { box: 7, label: "Total value of purchases and all other inputs ex VAT", amount: "£44,550.00" },
  { box: 8, label: "Total value of all supplies of goods to EC member states ex VAT", amount: "£0.00" },
  { box: 9, label: "Total value of acquisitions of goods from EC member states ex VAT", amount: "£0.00" },
];

export const VAT_REVIEW_ITEMS = [
  {
    id: "unmatched-payment",
    title: "A payment has no matching invoice",
    description: "Confirm this was a sale to include the £960 VAT in your return",
  },
  {
    id: "purchase-vat-invoice",
    title: "A purchase needs a valid VAT invoice",
    description: "Screwfix has sent a full VAT invoice. Review it to add it to your Q2 return.",
  },
];

export const VAT_ACTIVITY_ITEMS = [
  {
    id: "box-one",
    actor: "Copilot",
    timestamp: "4:53 pm",
    title: "Box 1 updated to £24,940.00",
    preview: "Latest sales entries included in your VAT return",
  },
  {
    id: "duplicates",
    actor: "Copilot",
    timestamp: "1:34 pm",
    title: "Removed 5 duplicate invoices",
    preview: "Duplicate invoice records excluded from the return",
  },
  {
    id: "reconciled",
    actor: "Copilot",
    timestamp: "1:01 pm",
    title: "Reconciled all 9 boxes to your ledger",
    preview: "VAT box totals now match your accounting records",
  },
  {
    id: "reverse-charge",
    actor: "Copilot",
    timestamp: "7:40 am",
    title: "Applied reverse charge to CloudFlow invoice",
    preview: "Reverse-charge VAT included in the correct boxes",
  },
];
