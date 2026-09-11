import { describe, expect, it } from "vitest";
import type { BankAccountTransaction } from "./bankAccountsData";
import { SUGGEST_CATEGORY_OPTION_LABEL } from "./bankAccountsData";
import {
  CREATE_TRANSACTION_FOR_DIFFERENCE_LABEL,
  FIND_MATCHES_DEFAULT_COUNT,
  FIND_MATCHES_LABEL,
  SPLIT_TRANSACTION_LABEL,
  SUGGEST_A_LEDGER_ACCOUNT_LABEL,
  buildCopilotMatchContextItems,
  buildCreateDifferenceTransactionAssistantMessage,
  buildFindMatchesAssistantMessage,
  buildMatchConfirmationAssistantMessage,
  calculateCopilotMatchTotals,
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

describe("calculateCopilotMatchTotals", () => {
  it("returns zero difference when selected records equal the bank line", () => {
    const source = makeTransaction({
      id: "bar-1",
      merchantName: "M&S",
      amount: -86.42,
    });
    const [exactMatch] = buildCopilotMatchContextItems(source);
    const totals = calculateCopilotMatchTotals(source, [exactMatch]);

    expect(totals.bankAmountGbp).toBe(86.42);
    expect(totals.selectedTotalGbp).toBe(86.42);
    expect(totals.differenceGbp).toBe(0);
  });

  it("returns a positive difference when selected records under-cover the bank line", () => {
    const source = makeTransaction({
      id: "bar-1",
      merchantName: "M&S",
      amount: -86.42,
    });
    const items = buildCopilotMatchContextItems(source);
    const invoiceMatch = items.find((item) => item.recordType === "Purchase invoice");
    if (!invoiceMatch) throw new Error("Expected purchase invoice candidate");

    const totals = calculateCopilotMatchTotals(source, [invoiceMatch]);

    expect(totals.differenceGbp).toBeGreaterThan(0);
  });
});

describe("buildMatchConfirmationAssistantMessage", () => {
  it("confirms a full match when amounts balance", () => {
    const source = makeTransaction({
      id: "bar-1",
      merchantName: "M&S",
      amount: -86.42,
    });
    const [exactMatch] = buildCopilotMatchContextItems(source);
    const message = buildMatchConfirmationAssistantMessage(source, [exactMatch]);

    expect(message.workflowStepId).toBe("bank-review-match-confirmed");
    expect(message.content).toContain("full match");
    expect(message.content).toContain("moved to Posted");
    expect(message.cardTitle).toBe("Matched · M&S");
    expect(message.canvasTitle).toBe("Match · M&S");
    expect(message.bankReview?.focus?.status).toBe("Matched");
    expect(message.bankReview?.focus?.facts?.some(
      (fact) => fact.label === "Matched to",
    )).toBe(true);
    expect(message.bankReview?.matchContextItems).toHaveLength(1);
    expect(message.content).toContain("M&S");
  });

  it("explains a remainder and asks about covering the difference", () => {
    const source = makeTransaction({
      id: "bar-1",
      merchantName: "M&S",
      amount: -86.42,
    });
    const items = buildCopilotMatchContextItems(source);
    const invoiceMatch = items.find((item) => item.recordType === "Purchase invoice");
    if (!invoiceMatch) throw new Error("Expected purchase invoice candidate");
    const message = buildMatchConfirmationAssistantMessage(source, [invoiceMatch]);

    expect(message.workflowStepId).toBe("bank-review-match-difference");
    expect(message.content).toContain("remains unmatched");
    expect(message.content).toContain("create a transaction to cover the difference");
  });

  it("explains when selected records exceed the bank line without opening a canvas", () => {
    const source = makeTransaction({
      id: "bar-1",
      merchantName: "M&S",
      amount: -86.42,
    });
    const items = buildCopilotMatchContextItems(source);
    const message = buildMatchConfirmationAssistantMessage(source, items);

    expect(message.workflowStepId).toBe("bank-review-match-over");
    expect(message.content).toContain("more than the bank line");
    expect(message.content).toContain(
      "create a transaction with the amount left over",
    );
    expect(message.cardTitle).toBeUndefined();
    expect(message.canvasTitle).toBeUndefined();
    expect(message.bankReview?.focus?.transaction?.id).toBe("bar-1");
  });
});

describe("buildCreateDifferenceTransactionAssistantMessage", () => {
  it("offers to create a transaction for the unmatched remainder", () => {
    const source = makeTransaction({
      id: "bar-1",
      merchantName: "M&S",
      amount: -86.42,
    });
    const message = buildCreateDifferenceTransactionAssistantMessage(source, 6.91);

    expect(message.workflowStepId).toBe("bank-review-create-difference-transaction");
    expect(message.content).toContain("£6.91");
    expect(message.content).toContain("cover the remaining amount");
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
