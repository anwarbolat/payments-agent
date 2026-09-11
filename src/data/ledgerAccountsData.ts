// MOCK DATA — nominal codes for the categories the books already use.

import {
  ALL_TRANSACTION_CATEGORY_LABELS,
  MONEY_IN_CATEGORIES,
  MONEY_OUT_CATEGORIES,
  TRANSFER_CATEGORY,
  getTransactionCategories,
} from "./transactionCategoriesData";

/**
 * An accountant works in nominal codes where a business owner works in plain
 * categories — the same account, named the way each of them reads it. Codes
 * follow the usual ranges: 1200s bank, 4000s income, 5000s cost of sales,
 * 6000s direct costs, 7000s overheads.
 */
const LEDGER_ACCOUNT_CODES: Record<string, string> = {
  // Money in
  "non-business-money-in": "4900",
  turnover: "4000",
  "other-business-money-in": "4905",
  "grants-and-funding": "4910",
  "sale-of-assets": "4200",

  // Money out
  "non-business-money-out": "9998",
  "accountancy-professional-fees": "7600",
  "advertising-and-marketing": "6201",
  "bank-credit-card-finance-costs": "7901",
  "business-entertainment": "8201",
  "computer-equipment-and-software": "7504",
  "goods-materials-cost-of-sales": "5000",
  "hotel-and-accommodation": "7402",
  "interest-charged-on-loans": "7903",
  "office-equipment-rental": "7700",
  "office-stationery": "7500",
  "other-business-expenses": "8200",
  "construction-industry-subcontractors": "6002",
  "phone-and-internet": "7550",
  postage: "7501",
  "property-equipment-repairs-renewals": "7800",
  "rent-rates-and-insurance": "7100",
  "staff-training-and-other-costs": "7006",
  "staff-wages-and-salaries": "7000",
  "subscriptions-and-memberships": "8310",
  "travel-expenses": "7400",
  utilities: "7200",
  "vehicle-other-costs": "7304",
  "vehicle-fuel": "7300",
  "vehicle-insurance": "7303",
  "vehicle-leasing": "7301",
  "vehicle-maintenance": "7302",

  // Transfers
  "bank-credit-card-cash-transfer": "1200",
};

/**
 * The shorter set the bank feed itself is seeded with. Same ledger, named the
 * way the feed names it — Sage's own nominal numbering.
 */
const BANK_CATEGORY_LEDGER_CODES: Record<string, string> = {
  "Sales income": "4000",
  "Raw materials": "5000",
  "Office supplies": "7500",
  Utilities: "7200",
  Fuel: "7300",
  Travel: "7400",
  "Travel and subsistence": "7406",
  Software: "7504",
  Insurance: "8204",
  "Bank transfer": "1200",
  "Office equipment": "0030",
  Rent: "7100",
  "Staff welfare": "7007",
  "Wages and salaries": "7000",
};

const CODE_BY_LABEL = new Map(
  [
    ...[...MONEY_IN_CATEGORIES, ...MONEY_OUT_CATEGORIES, TRANSFER_CATEGORY].map(
      (category) => [category.label, LEDGER_ACCOUNT_CODES[category.value]] as const,
    ),
    ...Object.entries(BANK_CATEGORY_LEDGER_CODES),
  ],
);

/** The nominal code an account posts to, where the prototype has one. */
export function getLedgerAccountCode(categoryLabel: string): string | undefined {
  return CODE_BY_LABEL.get(categoryLabel.trim());
}

/**
 * A category written the accountant's way: "7500 Office stationery". An unset
 * category stays unset, and anything the prototype has no code for keeps its
 * own name rather than gaining a made-up number.
 */
export function getLedgerAccountLabel(categoryLabel: string): string {
  const trimmed = categoryLabel.trim();
  if (!trimmed) return "";

  const code = CODE_BY_LABEL.get(trimmed);
  return code ? `${code} ${trimmed}` : trimmed;
}

/** The category behind a ledger label, so a selection round-trips. */
export function getCategoryFromLedgerAccountLabel(ledgerLabel: string): string {
  const trimmed = ledgerLabel.trim();
  const withoutCode = trimmed.replace(/^\d{4}\s+/, "");
  return CODE_BY_LABEL.has(withoutCode) ? withoutCode : trimmed;
}

/** Ledger accounts a transaction can post to, in its own direction. */
export function getLedgerAccountLabels(amount: number): string[] {
  return getTransactionCategories(amount).map((category) =>
    getLedgerAccountLabel(category.label));
}

/** Every ledger account, for bulk edits and filters that span both directions. */
export const ALL_LEDGER_ACCOUNT_LABELS: string[] =
  ALL_TRANSACTION_CATEGORY_LABELS.map(getLedgerAccountLabel);
