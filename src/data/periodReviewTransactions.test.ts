import { describe, expect, it } from "vitest";
import {
  PERIOD_REVIEW_PAGE_SIZE,
  PERIOD_REVIEW_PERIODS,
  PERIOD_REVIEW_TRANSACTIONS,
  comparePeriodReviewTransactions,
  formatPeriodReviewAmount,
  formatPeriodReviewDate,
  formatPeriodReviewDisallowableAdjustment,
  isTransactionInPeriod,
  withPeriodReviewState,
  type PeriodReviewSortColumn,
} from "./periodReviewTransactions";

describe("period review transactions", () => {
  it("defaults the review table to 100 items per page", () => {
    expect(PERIOD_REVIEW_PAGE_SIZE).toBe(100);
  });

  it("formats transaction dates as DD MMM YYYY", () => {
    expect(PERIOD_REVIEW_TRANSACTIONS[0].date).toBe("30 Sep 2026");
    expect(formatPeriodReviewDate("2026-07-03")).toBe("03 Jul 2026");
  });

  it("includes realistic review states and transaction directions", () => {
    expect(PERIOD_REVIEW_TRANSACTIONS).toHaveLength(183);
    expect(PERIOD_REVIEW_TRANSACTIONS.some((item) => item.transactionType === "Money in")).toBe(true);
    expect(PERIOD_REVIEW_TRANSACTIONS.some((item) => item.transactionType === "Money out")).toBe(true);
    expect(PERIOD_REVIEW_TRANSACTIONS.some((item) => item.transaction === "Complete")).toBe(true);
    expect(PERIOD_REVIEW_TRANSACTIONS.some((item) => item.transaction === "Draft")).toBe(true);
    expect(
      PERIOD_REVIEW_TRANSACTIONS.filter((item) => item.transaction === "Complete").length,
    ).toBeGreaterThan(
      PERIOD_REVIEW_TRANSACTIONS.filter((item) => item.transaction === "Draft").length,
    );
    expect(PERIOD_REVIEW_TRANSACTIONS.some((item) => item.reviewState === "requires-review")).toBe(true);
    expect(PERIOD_REVIEW_TRANSACTIONS.some((item) => item.reviewState === "reviewed")).toBe(true);
    expect(
      PERIOD_REVIEW_TRANSACTIONS
        .filter((item) => item.reviewState === "reviewed")
        .every((item) => item.transaction === "Complete"),
    ).toBe(true);
  });

  it("completes drafts when reviewed and retains their other information", () => {
    const draft = PERIOD_REVIEW_TRANSACTIONS.find((item) => item.transaction === "Draft");
    expect(draft).toBeDefined();
    if (!draft) return;

    const reviewed = withPeriodReviewState(draft, "reviewed");
    expect(reviewed).toEqual({ ...draft, reviewState: "reviewed", transaction: "Complete" });
    expect(withPeriodReviewState(reviewed, "requires-review")).toEqual({
      ...draft,
      reviewState: "requires-review",
      transaction: "Complete",
    });
  });

  it("includes a few journals and only uses negative amounts for money out", () => {
    const journals = PERIOD_REVIEW_TRANSACTIONS.filter((item) => item.transactionType === "Journal");
    expect(journals).toHaveLength(4);
    expect(new Set(journals.map((item) => item.transaction))).toEqual(
      new Set(["Draft", "Complete"]),
    );
    expect(
      PERIOD_REVIEW_TRANSACTIONS
        .filter((item) => item.transactionType === "Money out")
        .every((item) => item.amount < 0),
    ).toBe(true);
  });

  it("has a useful mix of attached and unattached receipts", () => {
    const attachedCount = PERIOD_REVIEW_TRANSACTIONS.filter((item) => item.receipt).length;
    expect(attachedCount).toBeGreaterThan(0);
    expect(attachedCount).toBeLessThan(PERIOD_REVIEW_TRANSACTIONS.length);
    expect(
      PERIOD_REVIEW_TRANSACTIONS
        .filter((item) => item.receipt)
        .every((item) => item.receipt?.imageSrc.startsWith("/receipts/")),
    ).toBe(true);
    expect(new Set(
      PERIOD_REVIEW_TRANSACTIONS
        .filter((item) => item.receipt)
        .map((item) => item.sourceBank),
    )).toEqual(new Set(["Barclays", "Revolut", "American Express"]));
  });

  it("shows bank and manual transaction sources", () => {
    expect(new Set(PERIOD_REVIEW_TRANSACTIONS.map((item) => item.sourceBank))).toEqual(
      new Set(["Barclays", "Revolut", "American Express", "Manual"]),
    );
    ["Barclays", "Revolut", "American Express", "Manual"].forEach((source) => {
      const sourceTransactions = PERIOD_REVIEW_TRANSACTIONS.filter(
        (transaction) => transaction.sourceBank === source,
      );
      expect(new Set(sourceTransactions.map((transaction) => transaction.transaction))).toEqual(
        new Set(["Draft", "Complete"]),
      );
    });
  });

  it("contains exactly two partial allowability adjustments", () => {
    const adjustedTransactions = PERIOD_REVIEW_TRANSACTIONS.filter(
      (transaction) => transaction.adjustments.endsWith(" Allowable"),
    );

    expect(adjustedTransactions).toHaveLength(2);
    adjustedTransactions.forEach((transaction) => {
      expect(transaction.transactionType).toBe("Money out");
      expect(transaction.adjustments).toMatch(/^£\d+\.\d{2} Allowable$/);
    });
  });

  it("only uses supported adjustment labels and provides a balanced split transaction", () => {
    expect(
      PERIOD_REVIEW_TRANSACTIONS.every((transaction) =>
        transaction.adjustments === "—"
        || transaction.adjustments === "Split"
        || /^£[\d,]+\.\d{2} (?:Allowable|Disallowable)$/.test(transaction.adjustments)),
    ).toBe(true);

    const splitTransactions = PERIOD_REVIEW_TRANSACTIONS.filter(
      (transaction) => transaction.adjustments === "Split",
    );
    expect(splitTransactions).toHaveLength(1);
    expect(splitTransactions[0].description).toBe("BP Garages");
    expect(splitTransactions[0].category).toBe("-");
    expect(splitTransactions[0].splitItems).toHaveLength(2);
    expect(
      splitTransactions[0].splitItems?.reduce((total, splitItem) => total + splitItem.amount, 0),
    ).toBe(splitTransactions[0].amount);
  });

  it("uses a broad set of realistic transaction descriptions", () => {
    expect(new Set(PERIOD_REVIEW_TRANSACTIONS.map((item) => item.description)).size)
      .toBeGreaterThan(70);
  });

  it("contains transactions in every selectable period", () => {
    Object.keys(PERIOD_REVIEW_PERIODS).forEach((periodId) => {
      const matches = PERIOD_REVIEW_TRANSACTIONS.filter((transaction) =>
        isTransactionInPeriod(transaction, periodId as keyof typeof PERIOD_REVIEW_PERIODS));

      expect(matches.length).toBeGreaterThan(0);
      expect(matches.some((transaction) => transaction.reviewState === "requires-review")).toBe(true);
      expect(matches.some((transaction) => transaction.reviewState === "reviewed")).toBe(true);
    });
  });

  it("includes period boundaries and excludes adjacent dates", () => {
    const taxQuarterOne = PERIOD_REVIEW_TRANSACTIONS.filter((transaction) =>
      isTransactionInPeriod(transaction, "2026-q1"));

    expect(taxQuarterOne.at(0)?.dateValue).toBe("2026-07-05");
    expect(taxQuarterOne.at(-1)?.dateValue).toBe("2026-04-06");
    expect(taxQuarterOne.some((transaction) => transaction.dateValue === "2026-07-06")).toBe(false);
  });

  it("sorts every interactive table column in both directions", () => {
    const columns: readonly PeriodReviewSortColumn[] = [
      "date",
      "description",
      "amount",
      "category",
      "type",
      "source",
      "transaction",
      "status",
      "adjustments",
    ];

    columns.forEach((column) => {
      const left = PERIOD_REVIEW_TRANSACTIONS.find((transaction, index) =>
        PERIOD_REVIEW_TRANSACTIONS.slice(index + 1).some((candidate) =>
          comparePeriodReviewTransactions(transaction, candidate, column, "asc") !== 0));
      const right = left && PERIOD_REVIEW_TRANSACTIONS.find((candidate) =>
        comparePeriodReviewTransactions(left, candidate, column, "asc") !== 0);

      expect(left).toBeDefined();
      expect(right).toBeDefined();
      if (!left || !right) return;

      const ascending = comparePeriodReviewTransactions(left, right, column, "asc");
      const descending = comparePeriodReviewTransactions(left, right, column, "desc");
      expect(Math.sign(ascending)).toBe(-Math.sign(descending));
    });
  });

  it("formats money out with a leading minus sign", () => {
    expect(formatPeriodReviewAmount(-128.4)).toBe("-£128.40");
    expect(formatPeriodReviewAmount(1750)).toBe("£1,750.00");
  });

  it("formats a full disallowable adjustment without a negative sign", () => {
    expect(formatPeriodReviewDisallowableAdjustment(-128.4)).toBe("£128.40 Disallowable");
    expect(formatPeriodReviewDisallowableAdjustment(1750)).toBe("£1,750.00 Disallowable");
  });
});
