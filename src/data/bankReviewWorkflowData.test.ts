import { describe, expect, it } from "vitest";
import { BANK_REVIEW_FOLLOW_UP_ACTIONS } from "../components/copilot-sidebar/constants";
import {
  getWorkflowById,
  resolveWorkflowStep,
  shouldPostBankReviewTransaction,
  startWorkflow,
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
      expect(message?.cardTitle).toBe(
        `${item.merchantName} - ${item.categorySuggestion}`,
      );
      expect(message?.canvasTitle).toBe(message?.cardTitle);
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

  it("advances directly from each posted transaction to the next review canvas", () => {
    const workflow = getWorkflowById("bank-transactions-review");
    if (!workflow) throw new Error("Bank review workflow is missing");

    const opening = startWorkflow(workflow, workflow.label);
    if (!opening?.nextWorkflowState) throw new Error("Bank review summary did not start");

    let currentReview = resolveWorkflowStep(opening.nextWorkflowState, "Start review");
    if (!currentReview?.assistantMessage || !currentReview.nextWorkflowState) {
      throw new Error("First bank transaction review did not open");
    }

    expect(currentReview.assistantMessage.bankReview?.focus?.transaction?.merchantName)
      .toBe("M&S");

    BANK_REVIEW_PENDING_ITEMS.forEach((item, index) => {
      expect(currentReview?.assistantMessage?.workflowStepId).toBe(item.stepId);
      expect(currentReview?.assistantMessage?.bankReview?.focus?.transaction?.id)
        .toBe(item.transactionId);

      if (index === BANK_REVIEW_PENDING_ITEMS.length - 1) return;

      const nextReview = resolveWorkflowStep(currentReview!.nextWorkflowState!, "Post");
      if (!nextReview?.assistantMessage || !nextReview.nextWorkflowState) {
        throw new Error(`Bank review did not advance after ${item.merchantName}`);
      }

      currentReview = nextReview;

      if (index === 0) {
        expect(nextReview.assistantMessage.bankReview?.focus?.transaction?.merchantName)
          .toBe("Octopus Energy");
      }
    });

    const completion = resolveWorkflowStep(currentReview.nextWorkflowState, "Post");
    expect(completion?.assistantMessage?.workflowStepId).toBe("bank-review-complete");
  });

  it("posts accepted suggestions and leaves category alternatives pending", () => {
    expect(shouldPostBankReviewTransaction("Post")).toBe(true);
    expect(shouldPostBankReviewTransaction("Yes, use the suggestion")).toBe(true);
    expect(shouldPostBankReviewTransaction("Choose another category")).toBe(false);
    expect(shouldPostBankReviewTransaction("No, leave it for manual review")).toBe(false);
  });
});
