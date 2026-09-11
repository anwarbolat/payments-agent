// MOCK DATA — HMRC self-employment categories, brought over from the
// sole-trader-updates branch: money in and money out have their own sets.

export type TransactionCategory = {
  value: string;
  label: string;
  description: string;
};

/** Category options for money in (credit) transactions — HMRC self-employment income categories. */
export const MONEY_IN_CATEGORIES: TransactionCategory[] = [
  {
    value: "non-business-money-in",
    label: "Non-business money in",
    description: "Items that are not earnings of this business",
  },
  {
    value: "turnover",
    label: "Turnover",
    description: "Income from the sale of goods or services.",
  },
  {
    value: "other-business-money-in",
    label: "Other business money in",
    description: "Any other business income not included in turnover.",
  },
  {
    value: "grants-and-funding",
    label: "Grants and funding",
    description: "Grants or payments received to support this business.",
  },
  {
    value: "sale-of-assets",
    label: "Sale of assets",
    description: "Sale of assets such as machinery, equipment, and business vehicles.",
  },
];

/** Category options for money out (debit) transactions — HMRC self-employment expense categories. */
export const MONEY_OUT_CATEGORIES: TransactionCategory[] = [
  {
    value: "non-business-money-out",
    label: "Non-business money out",
    description:
      "Items that are not expenses of this business. For example, a computer for only personal use.",
  },
  {
    value: "accountancy-professional-fees",
    label: "Accountancy and other professional fees",
    description:
      "Fees paid to professionals such as accountants, solicitors, surveyors and architects.",
  },
  {
    value: "advertising-and-marketing",
    label: "Advertising and marketing",
    description:
      "Advertising such as cost of adverts in newspapers, magazines or mailshots and website costs.",
  },
  {
    value: "bank-credit-card-finance-costs",
    label: "Bank, credit card and other finance costs",
    description:
      "Charges such as fees for overdrafts and credit cards, hire purchase interest and payments on leases.",
  },
  {
    value: "business-entertainment",
    label: "Business entertainment",
    description: "Cost of entertaining clients, suppliers and customers, or hospitality at events.",
  },
  {
    value: "computer-equipment-and-software",
    label: "Computer equipment and software",
    description:
      "Computer equipment and software used for this business. For example, laptops, printers, headsets, software and license costs.",
  },
  {
    value: "goods-materials-cost-of-sales",
    label: "Goods, materials and other costs of sales",
    description: "Cost of goods that you're going to sell or use in providing a service.",
  },
  {
    value: "hotel-and-accommodation",
    label: "Hotel and accommodation",
    description: "Hotel room and accommodation costs.",
  },
  {
    value: "interest-charged-on-loans",
    label: "Interest charged on loans",
    description: "Interest charged on bank and business loans.",
  },
  {
    value: "office-equipment-rental",
    label: "Office equipment rental",
    description: "Cost of renting office equipment.",
  },
  {
    value: "office-stationery",
    label: "Office stationery",
    description:
      "Cost of stationery used for this business. For example, printed business cards, letterheads, envelopes, paper, pens and other stationery items.",
  },
  {
    value: "other-business-expenses",
    label: "Other business expenses",
    description:
      "Other business expenses not included elsewhere. For example, office refreshments, trade journals, and safety clothing or branded staff uniforms.",
  },
  {
    value: "construction-industry-subcontractors",
    label: "Payments to construction industry subcontractors",
    description: "Payments to subcontractors or any person or company for any type of construction work.",
  },
  {
    value: "phone-and-internet",
    label: "Phone and internet",
    description: "Phone, mobile, and internet costs.",
  },
  {
    value: "postage",
    label: "Postage",
    description: "Postage and shipping costs.",
  },
  {
    value: "property-equipment-repairs-renewals",
    label: "Property and equipment repairs and renewals",
    description: "Costs of repairs, maintenance and renewals of property and equipment.",
  },
  {
    value: "rent-rates-and-insurance",
    label: "Rent, rates and insurance",
    description: "Rent and rates for business premises, property insurance and security.",
  },
  {
    value: "staff-training-and-other-costs",
    label: "Staff training and other costs",
    description: "Training for staff or employees and other staff costs such as agency fees.",
  },
  {
    value: "staff-wages-and-salaries",
    label: "Staff wages and salaries",
    description:
      "Wages, salaries, bonuses, pensions and benefits for staff or employees. Employers' National Insurance contributions.",
  },
  {
    value: "subscriptions-and-memberships",
    label: "Subscriptions and memberships",
    description: "Professional fees and subscription costs.",
  },
  {
    value: "travel-expenses",
    label: "Travel expenses",
    description: "Travel expenses such as train, bus, air, and taxi fares.",
  },
  {
    value: "utilities",
    label: "Utilities",
    description: "Utility costs such as light, heat, power, and water.",
  },
  {
    value: "vehicle-other-costs",
    label: "Vehicle - other costs",
    description: "Car or van licence fees and other costs such as AA or RAC membership.",
  },
  {
    value: "vehicle-fuel",
    label: "Vehicle fuel",
    description: "Car or van fuel costs.",
  },
  {
    value: "vehicle-insurance",
    label: "Vehicle insurance",
    description: "Car or van insurance costs.",
  },
  {
    value: "vehicle-leasing",
    label: "Vehicle leasing",
    description: "Car or van lease payments or hire charges.",
  },
  {
    value: "vehicle-maintenance",
    label: "Vehicle maintenance",
    description: "Car or van repairs and servicing costs.",
  },
];

/**
 * Moving money between the business's own accounts isn't income or
 * expenditure at all, so it sits outside both HMRC category lists — a
 * transfer only ever has this one category, and the select is rendered
 * read-only (see isTransfer in TransactionsPage) rather than offering a
 * choice there's nothing to choose from.
 */

export const TRANSFER_CATEGORY: TransactionCategory = {
  value: "bank-credit-card-cash-transfer",
  label: "Bank, credit card or cash transfer",
  description: "Money moved between your own accounts — not business income or expenditure.",
};

/** The set that applies to a transaction: credits take money in, debits money out. */
export function getTransactionCategories(amount: number): TransactionCategory[] {
  return amount > 0 ? MONEY_IN_CATEGORIES : MONEY_OUT_CATEGORIES;
}

/** Labels for the set that applies to a transaction. */
export function getTransactionCategoryLabels(amount: number): string[] {
  return getTransactionCategories(amount).map((category) => category.label);
}

/** Every label, for bulk edits and filters that span both directions. */
export const ALL_TRANSACTION_CATEGORY_LABELS: string[] = [
  ...MONEY_IN_CATEGORIES,
  ...MONEY_OUT_CATEGORIES,
  TRANSFER_CATEGORY,
].map((category) => category.label);
