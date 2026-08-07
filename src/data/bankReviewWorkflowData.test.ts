import { describe, expect, it } from "vitest";
import { BANK_REVIEW_FOLLOW_UP_ACTIONS } from "../components/copilot-sidebar/constants";
import {
  getWorkflowById,
  shouldPostBankReviewTransaction,
} from "../components/copilot-sidebar/workflows";
import { getPendingBankTransactions } from "./bankAccountsData";
import {
  BANK_REVIEW_PENDING_COUNT,
  BANK_REVIEW_PENDING_ITEMS,
} from "./bankReviewWorkflowData";

describe("bank transaction Copilot review", () => {
  it("uses the same seven transactions and category suggestions as Pending", () => {
    const pendingTransactions = getPendingBankTransactions();

    expect(BANK_REVIEW_PENDING_COUNT).toBe(7);
    expect(BANK_REVIEW_PENDING_ITEMS.map((item) => item.transactionId))
      .toEqual(pendingTransactions.map((transaction) => transaction.id));

    BANK_REVIEW_PENDING_ITEMS.forEach((item, index) => {
      const pendingTransaction = pendingTransactions[index];
      const categoryFact = item.canvas.focus?.facts.find(
        (fact) => fact.label === "Suggested category",
      );

      expect(item.merchantName).toBe(pendingTransaction.merchantName);
      expect(item.categorySuggestion).toBe(pendingTransaction.category);
      expect(categoryFact?.value).toBe(pendingTransaction.category);
      expect(item.rationale.length).toBeGreaterThan(20);
    });
  });

  it("walks through all seven suggestions before completing", () => {
    const workflow = getWorkflowById("bank-transactions-review");
    const expectedStepIds = BANK_REVIEW_PENDING_ITEMS.map((item) => item.stepId);

    expect(workflow?.steps.map((step) => step.id)).toEqual([
      "bank-review-summary",
      ...expectedStepIds,
      "bank-review-complete",
    ]);

    BANK_REVIEW_PENDING_ITEMS.forEach((item, index) => {
      const step = workflow?.steps[index + 1];
      const message = step?.buildAssistantMessage?.(
        index === 0 ? "Start review" : "Post",
      );

      expect(message?.content).toContain(item.merchantName);
      expect(message?.content).toContain(item.categorySuggestion);
      expect(BANK_REVIEW_FOLLOW_UP_ACTIONS[item.stepId]).toEqual([
        "Post",
        "Choose another category",
      ]);
    });

    const completionMessage = workflow?.steps.at(-1)?.buildAssistantMessage?.(
      "Post",
    );

    expect(completionMessage?.canvasTitle).toBe("7 transactions reviewed with Copilot");
    expect(completionMessage?.bankReview?.reviewedTransactions).toHaveLength(7);
  });

  it("posts accepted suggestions and leaves category alternatives pending", () => {
    expect(shouldPostBankReviewTransaction("Post")).toBe(true);
    expect(shouldPostBankReviewTransaction("Yes, use the suggestion")).toBe(true);
    expect(shouldPostBankReviewTransaction("Choose another category")).toBe(false);
    expect(shouldPostBankReviewTransaction("No, leave it for manual review")).toBe(false);
  });
});
