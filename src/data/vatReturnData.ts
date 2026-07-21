// MOCK DATA — replace with real API responses

import {
  MOCK_VAT_DUE_DATE_LONG,
  MOCK_VAT_PERIOD_LABEL,
  MOCK_VAT_PERIOD_LABEL_LONG,
} from "../utils/mockDates";
import { PRODUCT_SHELL_ORG } from "./productShellNav";

/**
 * UK VAT Return (VAT100) boxes 1–9.
 * Figures are for Rose & Rye Bakery Ltd — boxes 3 and 5 must equal the derived totals.
 */
export type VatReturnBox = {
  box: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  label: string;
  /** Formatted GBP amount, e.g. "£4,280.00" */
  amount: string;
};

export type VatReturnDocument = {
  periodLabel: string;
  periodLabelLong: string;
  businessName: string;
  vrn: string;
  status: string;
  dueDate: string;
  boxes: VatReturnBox[];
  /** Net VAT to pay (box 5) — used in chat copy */
  netVatDue: string;
  checks: string[];
};

/**
 * Box arithmetic (GBP):
 * 1 £4,280.00 + 2 £0.00 = 3 £4,280.00
 * 3 £4,280.00 − 4 £1,856.40 = 5 £2,423.60
 * Box 1 ≈ 20% of box 6; box 4 ≈ 20% of box 7
 */
export const ROSE_AND_RYE_VAT_RETURN: VatReturnDocument = {
  periodLabel: MOCK_VAT_PERIOD_LABEL,
  periodLabelLong: MOCK_VAT_PERIOD_LABEL_LONG,
  businessName: PRODUCT_SHELL_ORG.name,
  vrn: "GB 847 291 036",
  status: "Ready to submit",
  dueDate: MOCK_VAT_DUE_DATE_LONG,
  netVatDue: "£2,423.60",
  checks: [
    "Sales invoices match box 6 net outputs",
    "Purchase invoices match box 7 net inputs",
    "No EU acquisitions in the period (boxes 2, 8 and 9 are £0.00)",
    "VAT rates applied correctly on standard-rated lines",
  ],
  boxes: [
    {
      box: 1,
      label: "VAT due on sales and other outputs",
      amount: "£4,280.00",
    },
    {
      box: 2,
      label: "VAT due on acquisitions from other EC Member States",
      amount: "£0.00",
    },
    {
      box: 3,
      label: "Total VAT due (sum of boxes 1 and 2)",
      amount: "£4,280.00",
    },
    {
      box: 4,
      label: "VAT reclaimed on purchases and other inputs",
      amount: "£1,856.40",
    },
    {
      box: 5,
      label: "Net VAT to pay to HMRC or reclaim",
      amount: "£2,423.60",
    },
    {
      box: 6,
      label: "Total value of sales and all other outputs excluding any VAT",
      amount: "£21,400.00",
    },
    {
      box: 7,
      label: "Total value of purchases and all other inputs excluding any VAT",
      amount: "£9,282.00",
    },
    {
      box: 8,
      label: "Total value of all supplies of goods and related costs to other EC Member States",
      amount: "£0.00",
    },
    {
      box: 9,
      label: "Total value of all acquisitions of goods and related costs from other EC Member States",
      amount: "£0.00",
    },
  ],
};
