import { describe, expect, it } from "vitest";
import {
  BANK_ACCOUNTS,
  getBankCategoryConfidence,
  getBankInvoiceReference,
  postBankTransaction,
  undoPostedBankTransaction,
} from "./bankAccountsData";

describe("postBankTransaction", () => {
  it("moves a transaction from pending to posted without mutating the source data", () => {
    const sourceTransactions = BANK_ACCOUNTS[0].transactions;
    const pendingTransaction = sourceTransactions.find(
      (transaction) => transaction.status === "unprocessed",
    )!;

    const updatedTransactions = postBankTransaction(
      sourceTransactions,
      pendingTransaction.id,
    );

    expect(updatedTransactions.find((transaction) => transaction.id === pendingTransaction.id))
      .toMatchObject({ status: "matched", matchingStatus: "Full match" });
    expect(sourceTransactions.find((transaction) => transaction.id === pendingTransaction.id)?.status)
      .toBe("unprocessed");
    expect(updatedTransactions.filter((transaction) => transaction.status === "unprocessed"))
      .toHaveLength(
        sourceTransactions.filter((transaction) => transaction.status === "unprocessed").length - 1,
      );
  });

  it("preserves saved bookkeeping values and can return the transaction to pending", () => {
    const sourceTransactions = BANK_ACCOUNTS[0].transactions;
    const pendingTransaction = sourceTransactions.find(
      (transaction) => transaction.status === "unprocessed",
    )!;
    const savedValues = {
      defaultProcessingMode: "create" as const,
      contact: "M&S Foodhall Battersea",
      category: "Bank transfer",
      vatRate: "No VAT" as const,
    };

    const postedTransactions = postBankTransaction(
      sourceTransactions,
      pendingTransaction.id,
      savedValues,
    );
    const restoredTransactions = undoPostedBankTransaction(
      postedTransactions,
      pendingTransaction.id,
    );

    expect(postedTransactions.find((transaction) => transaction.id === pendingTransaction.id))
      .toMatchObject({ status: "matched", ...savedValues });
    expect(restoredTransactions.find((transaction) => transaction.id === pendingTransaction.id))
      .toMatchObject({ status: "unprocessed", ...savedValues });
  });
});

describe("getBankCategoryConfidence", () => {
  it("prefills a confidence level and conversational explanation for every transaction", () => {
    const transactions = BANK_ACCOUNTS.flatMap((account) => account.transactions);
    const confidenceDetails = transactions.map(getBankCategoryConfidence);

    expect(confidenceDetails).toHaveLength(transactions.length);
    expect(new Set(confidenceDetails.map(({ level }) => level)))
      .toEqual(new Set(["High", "Medium", "Low"]));
    confidenceDetails.forEach(({ explanation }) => {
      expect(explanation.length).toBeGreaterThan(80);
    });
  });
});

describe("getBankInvoiceReference", () => {
  it("returns a stable sales invoice reference for every seeded transaction", () => {
    BANK_ACCOUNTS.flatMap((account) => account.transactions).forEach((transaction) => {
      expect(getBankInvoiceReference(transaction)).toMatch(/^SI-\d{4}$/);
      expect(getBankInvoiceReference(transaction)).toBe(getBankInvoiceReference(transaction));
    });
  });
});

describe("bank transaction processing defaults", () => {
  it("starts the first two Barclays transactions in Create mode", () => {
    expect(BANK_ACCOUNTS[0].transactions.slice(0, 2).map((transaction) => (
      transaction.defaultProcessingMode
    ))).toEqual(["create", "create"]);
  });
});
