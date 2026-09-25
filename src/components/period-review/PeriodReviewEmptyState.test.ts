import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PeriodReviewEmptyState from "./PeriodReviewEmptyState";

describe("PeriodReviewEmptyState", () => {
  it("shows the all-up-to-date message for Requires review", () => {
    const markup = renderToStaticMarkup(
      createElement(PeriodReviewEmptyState, { activeTab: "requires-review" }),
    );

    expect(markup).toContain("You’re all up to date");
    expect(markup).toContain("There are no transactions to review.");
    expect(markup).toContain("bank-reconciliation.svg");
    expect(markup).toContain("period-review-empty-success-tick");
  });

  it("shows guidance for an empty Reviewed list", () => {
    const markup = renderToStaticMarkup(
      createElement(PeriodReviewEmptyState, { activeTab: "reviewed" }),
    );

    expect(markup).toContain("No transactions reviewed");
    expect(markup).toContain("Mark transactions as reviewed to see them here.");
    expect(markup).not.toContain("period-review-empty-success-tick");
  });
});
