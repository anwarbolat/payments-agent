import { describe, expect, it } from "vitest";
import type { BankAccountTransaction } from "./bankAccountsData";
import { getBankTransactionMatchCandidates } from "./bankTransactionMatchesData";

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
});
