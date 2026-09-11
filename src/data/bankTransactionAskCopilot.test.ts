import { describe, expect, it } from "vitest";
import type { BankAccountTransaction } from "./bankAccountsData";
import { SUGGEST_CATEGORY_OPTION_LABEL } from "./bankAccountsData";
import {
  FIND_MATCHES_DEFAULT_COUNT,
  FIND_MATCHES_LABEL,
  SPLIT_TRANSACTION_LABEL,
  SUGGEST_A_LEDGER_ACCOUNT_LABEL,
  buildCopilotMatchContextItems,
  buildFindMatchesAssistantMessage,
  getAskBankTransactionFollowUpActions,
} from "./bankTransactionAskCopilot";
import { getPendingBankTransactions } from "./bankAccountsData";

function makeTransaction(
  partial: Partial<BankAccountTransaction> & Pick<BankAccountTransaction, "id" | "merchantName" | "amount">,
): BankAccountTransaction {
  return {
    date: "11 Sep 2026",
    description: partial.merchantName,
    merchantType: "Retail",
    status: "unprocessed",
    defaultProcessingMode: "create",
    ...partial,
  };
}

describe("buildCopilotMatchContextItems", () => {
  it("returns Copilot-only records in the Banking match candidate shape", () => {
    const source = makeTransaction({
      id: "source",
      merchantName: "Marks & Spencer",
      amount: -86.42,
      category: "Office supplies",
    });

    const items = buildCopilotMatchContextItems(source);

    expect(items).toHaveLength(FIND_MATCHES_DEFAULT_COUNT);
    expect(items.every((item) => item.reference.length > 0)).toBe(true);
    expect(items.every((item) => item.reason.length > 0)).toBe(true);
    expect(items.every((item) => item.reference === "Marks & Spencer" || item.contact === "Marks & Spencer")).toBe(true);
    expect(items.some((item) => item.recordType === "Bank transaction")).toBe(true);
  });

  it("includes an exact amount match for the seeded M&S line", () => {
    const source = getPendingBankTransactions().find((transaction) => transaction.id === "bar-1");
    if (!source) throw new Error("Expected M&S pending transaction bar-1");

    const items = buildCopilotMatchContextItems(source);

    expect(items).toHaveLength(FIND_MATCHES_DEFAULT_COUNT);
    expect(items.some((item) => item.outstandingGbp === Math.abs(source.amount))).toBe(true);
    expect(items.every((item) =>
      item.reference === "M&S" || item.contact === "M&S" || item.contact === source.sourceAccountName)).toBe(true);
  });
});

describe("buildFindMatchesAssistantMessage", () => {
  it("puts match context items on the canvas without banking row data", () => {
    const source = makeTransaction({
      id: "bar-1",
      merchantName: "M&S",
      amount: -86.42,
    });
    const items = buildCopilotMatchContextItems(source);
    const message = buildFindMatchesAssistantMessage(source, items);

    expect(message.bankReview?.matchContextItems).toHaveLength(FIND_MATCHES_DEFAULT_COUNT);
    expect(message.bankReview?.focus?.transaction?.id).toBe("bar-1");
    expect(message.bankReview?.matchCandidates).toBeUndefined();
    expect(message.bankReview?.usePendingTransactions).toBeUndefined();
    expect(message.workflowStepId).toBe("bank-review-find-matches");
    expect(message.content).toContain("3 possible matches");
    expect(message.content).toContain("bank transaction");
  });
});

describe("getAskBankTransactionFollowUpActions", () => {
  const transaction = makeTransaction({
    id: "bar-1",
    merchantName: "M&S",
    amount: -86.42,
    category: "Staff welfare",
  });

  it("always offers find matches and split transaction", () => {
    expect(getAskBankTransactionFollowUpActions(transaction, false)).toEqual([
      FIND_MATCHES_LABEL,
      SPLIT_TRANSACTION_LABEL,
    ]);
  });

  it("offers suggest a ledger account when the line has no category in accountant view", () => {
    expect(
      getAskBankTransactionFollowUpActions(
        makeTransaction({ id: "x", merchantName: "Cash", amount: -10 }),
        true,
      ),
    ).toEqual([
      FIND_MATCHES_LABEL,
      SPLIT_TRANSACTION_LABEL,
      SUGGEST_A_LEDGER_ACCOUNT_LABEL,
    ]);
  });

  it("offers suggest a category when the line has no category in business owner view", () => {
    expect(
      getAskBankTransactionFollowUpActions(
        makeTransaction({ id: "x", merchantName: "Cash", amount: -10 }),
        false,
      ),
    ).toEqual([
      FIND_MATCHES_LABEL,
      SPLIT_TRANSACTION_LABEL,
      SUGGEST_CATEGORY_OPTION_LABEL,
    ]);
  });
});
