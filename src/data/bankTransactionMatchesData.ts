// MOCK DATA — replace with real API responses

import {
  bankTransactionCopilotAssessment,
  getBankInvoiceReference,
  type BankAccountTransaction,
  type BankTransactionProcessingMode,
} from "./bankAccountsData";
import { formatDDMMMYY, mockDaysAgo } from "../utils/mockDates";
import type { InvoiceDocument } from "../components/copilot-sidebar/types";

export type BankMatchRecordType =
  | "Sales invoice"
  | "Purchase invoice"
  | "Credit note"
  | "Receipt";

export type BankTransactionMatchCandidate = {
  id: string;
  reference: string;
  contact: string;
  recordType: BankMatchRecordType;
  date: string;
  totalGbp: number;
  outstandingGbp: number;
  dueDate: string;
  paymentStatus: "Awaiting payment" | "Part paid" | "Paid";
  description: string;
  reason: string;
  suggested: boolean;
};

export const BANK_MATCH_RECORD_TYPE_OPTIONS = [
  "All record types",
  "Sales invoice",
  "Purchase invoice",
  "Credit note",
  "Receipt",
] as const;

type MatchDocumentParty = InvoiceDocument["from"];

const BUSINESS_PARTY: MatchDocumentParty = {
  name: "Rose & Rye Bakery Ltd",
  addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
  email: "accounts@roseandrye.co.uk",
};

const MATCH_DOCUMENT_CONTACTS: Record<string, Omit<MatchDocumentParty, "name">> = {
  "Canny Cakes Ltd": {
    addressLines: ["18 Kirkgate", "Leeds", "LS2 7DJ"],
    email: "accounts@cannycakes.co.uk",
  },
  "Booking.com": {
    addressLines: ["100 New Bridge Street", "London", "EC4V 6JA"],
    email: "business.accounts@booking.com",
  },
  "Octopus Energy": {
    addressLines: ["33 Holborn", "London", "EC1N 2HT"],
    email: "business@octopus.energy",
  },
  "IKEA Business": {
    addressLines: ["6 Glover Drive", "London", "N18 3HF"],
    email: "business.accounts@ikea.co.uk",
  },
};

function getContactParty(contact: string): MatchDocumentParty {
  return {
    name: contact,
    addressLines: MATCH_DOCUMENT_CONTACTS[contact]?.addressLines ?? [],
    email: MATCH_DOCUMENT_CONTACTS[contact]?.email,
  };
}

function formatDocumentDate(date: string) {
  return /\b\d{2}$/.test(date) ? date.replace(/\b(\d{2})$/, "20$1") : date;
}

function formatDocumentAmount(amountPence: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amountPence / 100);
}

/**
 * Pending rows use one simple count instead of exposing matching-service states.
 * High-confidence matches are already Posted; these counts are the records that
 * still need a person's review.
 */
export function getBankSuggestedMatchCount(transaction: BankAccountTransaction) {
  if (transaction.suggestedMatchCount !== undefined) {
    return transaction.suggestedMatchCount;
  }
  const labelledCount = transaction.unresolvedDetail?.match(/^(\d) suggestions?$/)?.[1];
  if (labelledCount) return Number(labelledCount);
  if (transaction.matchingStatus === "Full match") return 1;
  if (transaction.matchingStatus === "Partial match") return 3;
  return 0;
}

/**
 * AI-selected starting point for the table toggle. Unresolved rows with one or
 * more candidate records start in Match; rows without matching evidence retain
 * their seeded recommendation or fall back to Create.
 */
export function getBankRecommendedProcessingMode(
  transaction: BankAccountTransaction,
): BankTransactionProcessingMode {
  if (bankTransactionCopilotAssessment(transaction) === null) {
    return getBankSuggestedMatchCount(transaction) > 0 ? "match" : "create";
  }

  return transaction.defaultProcessingMode
    ?? (transaction.matchingStatus === "Full match" ? "match" : "create");
}

function referenceWithOffset(
  transaction: BankAccountTransaction,
  offset: number,
  recordType: BankMatchRecordType,
) {
  const referenceNumber = Number(getBankInvoiceReference(transaction).match(/\d+$/)?.[0] ?? "2800");
  const prefix = recordType === "Purchase invoice"
    ? "PI"
    : recordType === "Credit note"
      ? "SC"
      : recordType === "Receipt"
        ? "RCPT"
        : "SI";
  return `${prefix}-${referenceNumber + offset}`;
}

/**
 * PROTOTYPE: creates a stable, transaction-aware set of candidate records.
 * Production should request ranked candidates from the matching service.
 */
export function getBankTransactionMatchCandidates(
  transaction: BankAccountTransaction,
): BankTransactionMatchCandidate[] {
  const amount = Math.abs(transaction.amount);
  const amountPence = Math.round(amount * 100);
  const suggestedMatchCount = getBankSuggestedMatchCount(transaction);
  const isCardPurchase = transaction.amount < 0
    && transaction.description.toLowerCase().includes("card payment");
  const primaryRecordType: BankMatchRecordType = isCardPurchase
    ? "Receipt"
    : transaction.amount >= 0
    ? "Sales invoice"
    : "Purchase invoice";
  const invoiceType: BankMatchRecordType = transaction.amount >= 0
    ? "Sales invoice"
    : "Purchase invoice";

  const firstSuggestedAmountPence = suggestedMatchCount === 3
    ? Math.round(amountPence * 0.6)
    : amountPence;
  const secondSuggestedAmountPence = suggestedMatchCount === 3
    ? amountPence - firstSuggestedAmountPence
    : Math.round(amountPence * 1.08);
  const firstSuggestedAmount = firstSuggestedAmountPence / 100;
  const secondSuggestedAmount = secondSuggestedAmountPence / 100;
  const creditAmount = Math.max(Math.round((amount * 0.12) * 100) / 100, 1);

  return [
    {
      id: `${transaction.id}-exact`,
      reference: referenceWithOffset(transaction, 0, primaryRecordType),
      contact: transaction.merchantName,
      recordType: primaryRecordType,
      date: transaction.date,
      totalGbp: firstSuggestedAmount,
      outstandingGbp: firstSuggestedAmount,
      dueDate: isCardPurchase
        ? transaction.date
        : formatDDMMMYY(mockDaysAgo(-12)),
      paymentStatus: isCardPurchase ? "Paid" : "Awaiting payment",
      description: isCardPurchase
        ? transaction.merchantType
        : transaction.amount >= 0
          ? "Customer invoice"
          : "Supplier invoice",
      reason: suggestedMatchCount >= 2
        ? "Same contact and payment reference"
        : "Same contact, amount and date",
      suggested: suggestedMatchCount >= 1,
    },
    {
      id: `${transaction.id}-contact`,
      reference: referenceWithOffset(transaction, 3, invoiceType),
      contact: transaction.merchantName,
      recordType: invoiceType,
      date: formatDDMMMYY(mockDaysAgo(4)),
      totalGbp: Math.round((secondSuggestedAmount * 1.25) * 100) / 100,
      outstandingGbp: secondSuggestedAmount,
      dueDate: formatDDMMMYY(mockDaysAgo(-7)),
      paymentStatus: "Part paid",
      description: transaction.amount >= 0 ? "Customer invoice" : "Supplier invoice",
      reason: suggestedMatchCount >= 2
        ? "Same contact and included in the payment reference"
        : "Same contact and a similar amount",
      suggested: suggestedMatchCount >= 2,
    },
    {
      id: `${transaction.id}-credit`,
      reference: referenceWithOffset(transaction, 7, "Credit note"),
      contact: transaction.merchantName,
      recordType: "Credit note",
      date: formatDDMMMYY(mockDaysAgo(9)),
      totalGbp: creditAmount,
      outstandingGbp: creditAmount,
      dueDate: formatDDMMMYY(mockDaysAgo(-5)),
      paymentStatus: "Awaiting payment",
      description: "Credit against the original invoice",
      reason: "Similar contact and amount",
      suggested: suggestedMatchCount === 3,
    },
  ];
}

/**
 * PROTOTYPE: builds the read-only accounting document shown from an optional
 * matching preview. The document values deliberately reconcile to the record
 * card so the preview can be trusted during selection.
 */
export function getBankTransactionMatchDocument(
  transaction: BankAccountTransaction,
  candidate: BankTransactionMatchCandidate,
): InvoiceDocument {
  const contactParty = getContactParty(candidate.contact);
  const isSalesInvoice = candidate.recordType === "Sales invoice";
  const isCreditNote = candidate.recordType === "Credit note";
  const isReceipt = candidate.recordType === "Receipt";
  const totalPence = Math.round(candidate.totalGbp * 100);
  const outstandingPence = Math.round(candidate.outstandingGbp * 100);
  const subtotalPence = Math.round(totalPence / 1.2);
  const vatPence = totalPence - subtotalPence;
  const documentType: InvoiceDocument["documentType"] = isCreditNote
    ? "credit-note"
    : isReceipt
      ? "receipt"
      : "invoice";
  const businessIsIssuer = isSalesInvoice || (isCreditNote && transaction.amount >= 0);

  return {
    invoiceNumber: candidate.reference,
    issueDate: formatDocumentDate(candidate.date),
    dueDate: formatDocumentDate(candidate.dueDate),
    status: candidate.paymentStatus,
    documentType,
    from: isReceipt ? contactParty : businessIsIssuer ? BUSINESS_PARTY : contactParty,
    billTo: isReceipt ? BUSINESS_PARTY : businessIsIssuer ? contactParty : BUSINESS_PARTY,
    lineItems: [
      {
        description: candidate.description,
        quantity: 1,
        unitPrice: formatDocumentAmount(subtotalPence),
        amount: formatDocumentAmount(subtotalPence),
        vatRate: "20%",
        vatAmount: formatDocumentAmount(vatPence),
      },
    ],
    subtotal: formatDocumentAmount(subtotalPence),
    vatRate: "20%",
    vatAmount: formatDocumentAmount(vatPence),
    total: formatDocumentAmount(totalPence),
    amountDue: outstandingPence === totalPence
      ? undefined
      : formatDocumentAmount(outstandingPence),
    paymentTermsLabel: isCreditNote
      ? "Applied to account"
      : isReceipt
        ? "Paid"
        : "Net 14",
    paymentMethodLabel: isCreditNote
      ? "Account credit"
      : isReceipt
        ? "Business card"
        : "Bank transfer",
    notes: isCreditNote
      ? "Credit against the original invoice."
      : undefined,
  };
}
