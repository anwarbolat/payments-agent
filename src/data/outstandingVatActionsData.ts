// MOCK DATA — replace with real API responses

export type OutstandingVatActionId = "unassigned-payment" | "reverse-charge";

export type VatTreatmentOption = {
  id: string;
  label: string;
};

export type OutstandingVatActionsDocument = {
  currentAction: OutstandingVatActionId;
  remainingCount: number;
  reverseChargeApplied?: boolean;
};

export type ReverseChargePurchase = {
  id: string;
  transaction: string;
  quantity: string;
  unitPrice: string;
  vat: string;
  country: string;
  treatment: string;
};

export const STANDARD_RATE_VAT_TREATMENT: VatTreatmentOption = {
  id: "standard-rate",
  label: "Standard rate (20%)",
};

export const VAT_TREATMENT_OPTIONS: readonly VatTreatmentOption[] = [
  STANDARD_RATE_VAT_TREATMENT,
  { id: "zero-rated", label: "Zero-rated (0%)" },
  { id: "exempt", label: "Exempt" },
  { id: "outside-scope", label: "Outside the scope of VAT" },
];

export const OUTSTANDING_VAT_ACTIONS_FIRST: OutstandingVatActionsDocument = {
  currentAction: "unassigned-payment",
  remainingCount: 2,
};

export const OUTSTANDING_VAT_ACTIONS_PRIYA_REPLY: OutstandingVatActionsDocument = {
  currentAction: "unassigned-payment",
  remainingCount: 1,
};

export const OUTSTANDING_VAT_ACTIONS_SECOND: OutstandingVatActionsDocument = {
  currentAction: "reverse-charge",
  remainingCount: 1,
};

export const UNASSIGNED_PAYMENT_DETAILS = {
  title: "Unassigned payment",
  status: "Awaiting decision",
  businessName: "Hartley Events Ltd.",
  date: "14 Apr 2026",
  paymentReference: "BACS-9812-ROSE",
  amount: "£4,800.00",
  vatImpact: "(20%) £960",
  quote: "QUO-1043 – £4,800",
  bankStatement: "Payment confirmed",
  previousPayments: "2 prior payments from same source",
  subtotal: "£3,840",
  vatAmount: "£960",
  total: "£4,800.00",
} as const;

export const REVERSE_CHARGE_ACTION_DETAILS = {
  title: "Reverse-charge purchases",
  status: "Awaiting decision",
  appliedStatus: "Applied",
  description:
    "Three purchases need a reverse-charge VAT treatment before the return can be submitted.",
  nextStep:
    "Review the transaction evidence and confirm the treatment with Sage Copilot.",
} as const;

export const REVERSE_CHARGE_PURCHASES: readonly ReverseChargePurchase[] = [
  {
    id: "shopify",
    transaction: "Shopify",
    quantity: "1",
    unitPrice: "£79.00",
    vat: "£0.00",
    country: "Ireland",
    treatment: "Reverse-charge",
  },
  {
    id: "canva",
    transaction: "Canva",
    quantity: "1",
    unitPrice: "£99.00",
    vat: "£0.00",
    country: "Ireland",
    treatment: "Reverse-charge",
  },
  {
    id: "meta-ads",
    transaction: "Meta Ads",
    quantity: "1",
    unitPrice: "£240.00",
    vat: "£0.00",
    country: "Ireland",
    treatment: "Reverse-charge",
  },
];

export const REVERSE_CHARGE_TREATMENT_OPTIONS = [
  { id: "reverse-charge", label: "Reverse-charge" },
  { id: "review-manually", label: "Review manually" },
] as const;

export const REVERSE_CHARGE_REVIEW_SUMMARY = {
  estimatedTaxImpact: "+£83.60 Box 1, +£83.60 Box 4 → net £0.00",
  confidence: "High — vendor + category matched",
} as const;
