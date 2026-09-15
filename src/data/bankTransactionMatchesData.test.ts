import { describe, expect, it } from "vitest";
import type { BankAccountTransaction } from "./bankAccountsData";
import {
  getBankTransactionMatchCandidates,
  getCopilotFindMatchCandidates,
} from "./bankTransactionMatchesData";

function transaction(amount: number): BankAccountTransaction {
  return {
    id: amount >= 0 ? "received-transaction" : "spent-transaction",
    date: "05 Aug 26",
    description: "Faster payment",
    merchantName: "Canny Cakes Ltd",
    merchantType: "Customer payment",
    amount,
    status: "unprocessed",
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

  it("names every suggested record after the bank line merchant", () => {
    const bankTransaction = transaction(-58.4);
    bankTransaction.id = "bar-20";
    bankTransaction.merchantName = "Royal Mail";
    bankTransaction.contact = "Royal Mail";
    bankTransaction.date = "07 Sep 26";

    const candidates = getBankTransactionMatchCandidates(bankTransaction);

    expect(candidates.every((candidate) => candidate.contact === "Royal Mail")).toBe(true);
    expect(candidates[0]).toMatchObject({
      totalGbp: 58.4,
      outstandingGbp: 58.4,
      date: "07 Sep 26",
    });
  });
});

describe("getCopilotFindMatchCandidates", () => {
  it("uses the bank line merchant instead of an unrelated supplier", () => {
    const bankTransaction = transaction(-86.42);
    bankTransaction.id = "bar-1";
    bankTransaction.merchantName = "M&S";
    bankTransaction.contact = "M&S";
    bankTransaction.sourceAccountName = "Barclays Business Current";

    const candidates = getCopilotFindMatchCandidates(bankTransaction);

    expect(candidates).toHaveLength(3);
    expect(candidates.every((candidate) =>
      candidate.reference === "M&S" || candidate.contact === "M&S")).toBe(true);
    expect(candidates.filter((candidate) => candidate.recordType === "Bank transaction")).toHaveLength(2);
  });
});
