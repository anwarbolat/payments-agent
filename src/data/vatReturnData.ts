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
  /** Formatted GBP amount, e.g. "£24,380.00" */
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
 * Labels and figures match the VAT Returns page (VatReturnBreakdown).
 * 1 £24,380.00 + 2 £0.00 = 3 £24,380.00
 * 3 £24,380.00 − 4 £8,910.00 = 5 £15,470.00
 * Box 1 = 20% of box 6; box 4 = 20% of box 7
 */
export const ROSE_AND_RYE_VAT_RETURN: VatReturnDocument = {
  periodLabel: MOCK_VAT_PERIOD_LABEL,
  periodLabelLong: MOCK_VAT_PERIOD_LABEL_LONG,
  businessName: PRODUCT_SHELL_ORG.name,
  vrn: "GB 847 291 036",
  status: "Ready to submit",
  dueDate: MOCK_VAT_DUE_DATE_LONG,
  netVatDue: "£15,470.00",
  checks: [
    "Sales invoices match box 6 net outputs",
    "Purchase invoices match box 7 net inputs",
    "No trading of EC goods in the period (boxes 2, 8 and 9 are £0.00)",
    "VAT rates applied correctly",
  ],
  boxes: [
    {
      box: 1,
      label: "VAT due on sales and other outputs",
      amount: "£24,380.00",
    },
    {
      box: 2,
      label: "VAT due on acquisitions from EC member states",
      amount: "£0.00",
    },
    {
      box: 3,
      label: "Total VAT due (Box 1 + Box 2)",
      amount: "£24,380.00",
    },
    {
      box: 4,
      label: "VAT reclaimed on purchases and other inputs",
      amount: "£8,910.00",
    },
    {
      box: 5,
      label: "Net VAT to pay HMRC (Box 3 − Box 4)",
      amount: "£15,470.00",
    },
    {
      box: 6,
      label: "Total value of sales and all other outputs ex VAT",
      amount: "£121,900.00",
    },
    {
      box: 7,
      label: "Total value of purchases and all other inputs ex VAT",
      amount: "£44,550.00",
    },
    {
      box: 8,
      label: "Total value of all supplies of goods to EC member states ex VAT",
      amount: "£0.00",
    },
    {
      box: 9,
      label: "Total value of acquisitions of goods from EC member states ex VAT",
      amount: "£0.00",
    },
  ],
};
