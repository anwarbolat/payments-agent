// MOCK DATA — replace with real API responses

import {
  getBankInvoiceReference,
  type BankAccountTransaction,
} from "./bankAccountsData";
import { formatDDMMMYY, mockDaysAgo } from "../utils/mockDates";

export type BankMatchRecordType = "Sales invoice" | "Purchase invoice" | "Credit note";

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
  const invoiceType: BankMatchRecordType = transaction.amount >= 0
    ? "Sales invoice"
    : "Purchase invoice";

  return [
    {
      id: `${transaction.id}-exact`,
      reference: referenceWithOffset(transaction, 0, invoiceType),
      contact: transaction.merchantName,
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
      contact: transaction.merchantName,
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
      contact: transaction.merchantName,
      recordType: "Credit note",
      date: formatDDMMMYY(mockDaysAgo(9)),
      totalGbp: Math.max(Math.round((amount * 0.88) * 100) / 100, 1),
      outstandingGbp: Math.max(Math.round((amount * 0.88) * 100) / 100, 1),
      reason: "Similar contact and amount within the selected period",
      suggested: false,
    },
  ];
}
