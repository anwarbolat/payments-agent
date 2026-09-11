// MOCK DATA — replace with real API responses

import {
  getBankInvoiceReference,
  type BankAccountTransaction,
} from "./bankAccountsData";
import { getMatchInvoiceCustomer } from "./journalLedgerData";
import { formatDDMMMYY, mockDaysAgo } from "../utils/mockDates";

export type BankMatchRecordType =
  | "Sales invoice"
  | "Purchase invoice"
  | "Credit note"
  | "Bank transaction";

export type BankTransactionMatchCandidate = {
  id: string;
  reference: string;
  contact: string;
  recordType: BankMatchRecordType;
  date: string;
  totalGbp: number;
  outstandingGbp: number;
  reason: string;
  suggested: boolean;
};

export const BANK_MATCH_RECORD_TYPE_OPTIONS = [
  "All record types",
  "Sales invoice",
  "Purchase invoice",
  "Credit note",
] as const;

function referenceWithOffset(
  transaction: BankAccountTransaction,
  offset: number,
  recordType: BankMatchRecordType,
) {
  const referenceNumber = Number(getBankInvoiceReference(transaction).replace("SI-", ""));
  const prefix = recordType === "Purchase invoice" ? "PI" : recordType === "Credit note" ? "SC" : "SI";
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
  // The candidates are invoices, so they name the same customer the matching
  // grid lists — not the card acquirer on the bank line.
  const contact = getMatchInvoiceCustomer(transaction);
  const invoiceType: BankMatchRecordType = transaction.amount >= 0
    ? "Sales invoice"
    : "Purchase invoice";

  return [
    {
      id: `${transaction.id}-exact`,
      reference: referenceWithOffset(transaction, 0, invoiceType),
      contact,
      recordType: invoiceType,
      date: transaction.date,
      totalGbp: amount,
      outstandingGbp: amount,
      reason: "Same contact, amount and transaction date",
      suggested: true,
    },
    {
      id: `${transaction.id}-contact`,
      reference: referenceWithOffset(transaction, 3, invoiceType),
      contact,
      recordType: invoiceType,
      date: formatDDMMMYY(mockDaysAgo(4)),
      totalGbp: Math.round((amount * 1.08) * 100) / 100,
      outstandingGbp: amount,
      reason: "Same contact with an outstanding balance that covers this transaction",
      suggested: true,
    },
    {
      id: `${transaction.id}-credit`,
      reference: referenceWithOffset(transaction, 7, "Credit note"),
      contact,
      recordType: "Credit note",
      date: formatDDMMMYY(mockDaysAgo(9)),
      totalGbp: Math.max(Math.round((amount * 0.88) * 100) / 100, 1),
      outstandingGbp: Math.max(Math.round((amount * 0.88) * 100) / 100, 1),
      reason: "Similar contact and amount within the selected period",
      suggested: false,
    },
  ];
}

/**
 * PROTOTYPE: the mirror of the above — matching from an invoice looks for the
 * bank line that paid it, so the candidates are transactions rather than
 * documents. Production should ask the matching service the same question the
 * other way round.
 */
/**
 * PROTOTYPE: Copilot Find matches — suggestions aligned to the bank line's merchant.
 * Never uses unrelated supplier names; Copilot-only, not written to Banking.
 */
export function getCopilotFindMatchCandidates(
  transaction: BankAccountTransaction,
): BankTransactionMatchCandidate[] {
  const merchant = transaction.contact?.trim() || transaction.merchantName;
  const amount = Math.abs(transaction.amount);
  const account = transaction.sourceAccountName ?? "Bank account";

  if (transaction.amount < 0) {
    return [
      {
        id: `${transaction.id}-copilot-txn-exact`,
        reference: merchant,
        contact: account,
        recordType: "Bank transaction",
        date: transaction.date,
        totalGbp: amount,
        outstandingGbp: amount,
        reason: "Same merchant, amount and transaction date",
        suggested: true,
      },
      {
        id: `${transaction.id}-copilot-txn-near`,
        reference: merchant,
        contact: account,
        recordType: "Bank transaction",
        date: formatDDMMMYY(mockDaysAgo(4)),
        totalGbp: Math.round(amount * 1.04 * 100) / 100,
        outstandingGbp: Math.round(amount * 1.04 * 100) / 100,
        reason: "Same merchant with a similar amount on a nearby date",
        suggested: true,
      },
      {
        id: `${transaction.id}-copilot-invoice`,
        reference: referenceWithOffset(transaction, 3, "Purchase invoice"),
        contact: merchant,
        recordType: "Purchase invoice",
        date: formatDDMMMYY(mockDaysAgo(7)),
        totalGbp: Math.max(Math.round(amount * 0.92 * 100) / 100, 1),
        outstandingGbp: Math.max(Math.round(amount * 0.92 * 100) / 100, 1),
        reason: "Same merchant with a similar amount within the selected period",
        suggested: false,
      },
    ];
  }

  const invoiceType: BankMatchRecordType = "Sales invoice";

  return [
    {
      id: `${transaction.id}-copilot-txn-exact`,
      reference: merchant,
      contact: account,
      recordType: "Bank transaction",
      date: transaction.date,
      totalGbp: amount,
      outstandingGbp: amount,
      reason: "Same merchant, amount and transaction date",
      suggested: true,
    },
    {
      id: `${transaction.id}-copilot-invoice-exact`,
      reference: referenceWithOffset(transaction, 0, invoiceType),
      contact: merchant,
      recordType: invoiceType,
      date: transaction.date,
      totalGbp: amount,
      outstandingGbp: amount,
      reason: "Same merchant, amount and transaction date",
      suggested: true,
    },
    {
      id: `${transaction.id}-copilot-invoice-near`,
      reference: referenceWithOffset(transaction, 4, invoiceType),
      contact: merchant,
      recordType: invoiceType,
      date: formatDDMMMYY(mockDaysAgo(5)),
      totalGbp: Math.round(amount * 1.06 * 100) / 100,
      outstandingGbp: amount,
      reason: "Same merchant with an outstanding balance that covers this transaction",
      suggested: false,
    },
  ];
}

export function getInvoiceMatchTransactionCandidates(
  transaction: BankAccountTransaction,
): BankTransactionMatchCandidate[] {
  const amount = Math.abs(transaction.amount);
  const account = transaction.sourceAccountName ?? "Bank account";
  // The bank line is with the same business the invoice is with, so the
  // suggestions carry the supplier the grid names rather than the card
  // acquirer the raw feed happens to hold.
  const merchant = getMatchInvoiceCustomer(transaction);

  return [
    {
      id: `${transaction.id}-txn-exact`,
      reference: merchant,
      contact: account,
      recordType: "Bank transaction",
      date: transaction.date,
      totalGbp: amount,
      outstandingGbp: amount,
      reason: "Same amount, paid on the invoice date",
      suggested: true,
    },
    {
      id: `${transaction.id}-txn-later`,
      reference: merchant,
      contact: account,
      recordType: "Bank transaction",
      date: formatDDMMMYY(mockDaysAgo(3)),
      totalGbp: amount,
      outstandingGbp: amount,
      reason: "Same amount, paid a few days after the invoice date",
      suggested: true,
    },
    {
      id: `${transaction.id}-txn-part`,
      reference: merchant,
      contact: account,
      recordType: "Bank transaction",
      date: formatDDMMMYY(mockDaysAgo(11)),
      totalGbp: Math.max(Math.round(amount * 0.6 * 100) / 100, 1),
      outstandingGbp: Math.max(Math.round(amount * 0.6 * 100) / 100, 1),
      reason: "Part payment from the same account",
      suggested: false,
    },
  ];
}
