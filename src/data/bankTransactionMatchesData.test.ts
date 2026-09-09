import { describe, expect, it } from "vitest";
import type { BankAccountTransaction } from "./bankAccountsData";
import {
  getBankRecommendedProcessingMode,
  getBankSuggestedMatchCount,
  getBankTransactionMatchCandidates,
  getBankTransactionMatchDocument,
} from "./bankTransactionMatchesData";

function transaction(
  amount: number,
  matchingStatus: BankAccountTransaction["matchingStatus"] = "Full match",
): BankAccountTransaction {
  return {
    id: amount >= 0 ? "received-transaction" : "spent-transaction",
    date: "05 Aug 26",
    description: "Faster payment",
    merchantName: "Canny Cakes Ltd",
    merchantType: "Customer payment",
    amount,
    status: "unprocessed",
    matchingStatus,
  };
}

describe("getBankTransactionMatchCandidates", () => {
  it("ranks an exact sales invoice first for money received", () => {
    const candidates = getBankTransactionMatchCandidates(transaction(523.14));

    expect(candidates).toHaveLength(3);
    expect(candidates[0]).toMatchObject({
      recordType: "Sales invoice",
      totalGbp: 523.14,
      outstandingGbp: 523.14,
      suggested: true,
    });
    expect(candidates[0].reference).toMatch(/^SI-\d{4}$/);
  });

  it("uses stable purchase references for money spent", () => {
    const bankTransaction = transaction(-214.18);
    const firstPass = getBankTransactionMatchCandidates(bankTransaction);
    const secondPass = getBankTransactionMatchCandidates(bankTransaction);

    expect(firstPass[0].recordType).toBe("Purchase invoice");
    expect(firstPass[0].reference).toMatch(/^PI-\d{4}$/);
    expect(secondPass).toEqual(firstPass);
  });

  it("turns matching-service results into one simple review count", () => {
    expect(getBankSuggestedMatchCount(transaction(100, "Full match"))).toBe(1);
    expect(getBankSuggestedMatchCount(transaction(100, "Partial match"))).toBe(3);
    expect(getBankSuggestedMatchCount(transaction(100, "No match"))).toBe(0);
  });

  it("supports a realistic two-suggestion review example", () => {
    const bankTransaction = {
      ...transaction(-156.33, "Partial match"),
      suggestedMatchCount: 2 as const,
    };

    expect(getBankSuggestedMatchCount(bankTransaction)).toBe(2);
    expect(
      getBankTransactionMatchCandidates(bankTransaction).filter(({ suggested }) => suggested),
    ).toHaveLength(2);
  });

  it("starts unresolved rows with suggested records in Match", () => {
    const bankTransaction = {
      ...transaction(-156.33, "No match"),
      defaultProcessingMode: "create" as const,
      suggestedMatchCount: 2 as const,
      unresolvedDetail: "2 suggestions" as const,
    };

    expect(getBankRecommendedProcessingMode(bankTransaction)).toBe("match");
  });

  it("starts unresolved rows without matching evidence in Create", () => {
    const bankTransaction = {
      ...transaction(-12.45, "No match"),
      defaultProcessingMode: "match" as const,
      suggestedMatchCount: 0 as const,
      unresolvedDetail: "Match not found" as const,
    };

    expect(getBankRecommendedProcessingMode(bankTransaction)).toBe("create");
  });

  it("supports allocating one payment across more than one suggested invoice", () => {
    const candidates = getBankTransactionMatchCandidates(transaction(523.14, "Partial match"));
    const suggestedCandidates = candidates.filter(({ suggested }) => suggested);

    expect(suggestedCandidates).toHaveLength(3);
    expect(
      Math.round((suggestedCandidates[0].outstandingGbp
        + suggestedCandidates[1].outstandingGbp) * 100),
    ).toBe(52314);
  });

  it("keeps manually searchable records separate from the one suggestion", () => {
    const candidates = getBankTransactionMatchCandidates(transaction(86.42, "Full match"));

    expect(candidates.filter(({ suggested }) => suggested)).toHaveLength(1);
    expect(candidates.filter(({ suggested }) => !suggested)).toHaveLength(2);
  });

  it("builds a sales invoice preview whose values match the selected record", () => {
    const bankTransaction = transaction(523.14);
    const candidate = getBankTransactionMatchCandidates(bankTransaction)[0];
    const document = getBankTransactionMatchDocument(bankTransaction, candidate);

    expect(document).toMatchObject({
      invoiceNumber: candidate.reference,
      documentType: "invoice",
      issueDate: "05 Aug 2026",
      total: "£523.14",
      from: { name: "Rose & Rye Bakery Ltd" },
      billTo: { name: "Canny Cakes Ltd" },
    });
    expect(document.lineItems[0]).toMatchObject({
      description: "Customer invoice",
      amount: "£435.95",
      vatAmount: "£87.19",
    });
  });

  it("shows the outstanding balance without changing a part-paid invoice total", () => {
    const bankTransaction = transaction(-214.18);
    const candidate = getBankTransactionMatchCandidates(bankTransaction)[1];
    const document = getBankTransactionMatchDocument(bankTransaction, candidate);

    expect(document.from.name).toBe("Canny Cakes Ltd");
    expect(document.billTo.name).toBe("Rose & Rye Bakery Ltd");
    expect(document.total).toBe("£289.14");
    expect(document.amountDue).toBe("£231.31");
  });

  it("uses credit-note language for credit record previews", () => {
    const bankTransaction = transaction(-100, "Partial match");
    const candidate = getBankTransactionMatchCandidates(bankTransaction)[2];
    const document = getBankTransactionMatchDocument(bankTransaction, candidate);

    expect(document).toMatchObject({
      invoiceNumber: candidate.reference,
      documentType: "credit-note",
      total: "£12.00",
      paymentTermsLabel: "Applied to account",
      paymentMethodLabel: "Account credit",
    });
  });

  it("builds a paid receipt preview for card purchases", () => {
    const bankTransaction = {
      ...transaction(-86.42, "No match"),
      description: "CARD PAYMENT M&S FOODHALL LEEDS 0074 07SEP26",
      merchantName: "M&S",
      merchantType: "Groceries",
      suggestedMatchCount: 1 as const,
    };
    const candidate = getBankTransactionMatchCandidates(bankTransaction)[0];
    const document = getBankTransactionMatchDocument(bankTransaction, candidate);

    expect(candidate).toMatchObject({
      recordType: "Receipt",
      paymentStatus: "Paid",
      suggested: true,
    });
    expect(document).toMatchObject({
      invoiceNumber: candidate.reference,
      documentType: "receipt",
      total: "£86.42",
      paymentTermsLabel: "Paid",
      paymentMethodLabel: "Business card",
      from: { name: "M&S" },
      billTo: { name: "Rose & Rye Bakery Ltd" },
    });
  });
});
