import { describe, expect, it } from "vitest";
import {
  BUSINESS_FEED_V2_OVERVIEW_RAIL_MAX,
  BUSINESS_FEED_V2_TRANSACTION_REVIEW_TASK_ID,
  BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT,
  getBusinessFeedV2OverviewRailTasks,
  getBusinessFeedV2PriorityTasks,
} from "./businessFeedV2PriorityTasks";

describe("business feed v2 priority tasks", () => {
  it("lists feed priority tasks — Urgent pill on reconnect only", () => {
    const tasks = getBusinessFeedV2PriorityTasks();
    expect(tasks).toHaveLength(7);

    expect(tasks[0]?.pod.title).toBe("Reconnect HSBC");
    expect(tasks[0]?.pod.eyebrow).toBe("Urgent");
    expect(tasks[0]?.pod.showEyebrow).toBe(true);
    expect(tasks[0]?.pod.ctaLabel).toBe("Reconnect");

    expect(tasks[1]?.pod.title).toBe("Send payment reminder");
    expect(tasks[1]?.pod.showEyebrow).toBe(false);
    expect(tasks[1]?.pod.ctaLabel).toBe("Send reminder");
    expect(tasks[1]?.pod.subtitle).toContain("Jennifer Hall");
    expect(tasks[1]?.pod.subtitle).toContain("£640.00");
    expect(tasks[1]?.seededWorkflowId).toBe("chase-overdue-invoices");

    expect(tasks[2]?.pod.title).toBe("MTD update");
    expect(tasks[2]?.pod.showEyebrow).toBe(false);
    expect(tasks[2]?.pod.ctaLabel).toBe("View update");

    expect(tasks[3]?.pod.title).toBe("Review bank transactions");
    expect(tasks[3]?.pod.showEyebrow).toBe(false);
    expect(tasks[3]?.pod.subtitle).toBe(
      `${BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT} transactions need category review.`,
    );
    expect(tasks[3]?.pod.ctaLabel).toBe("Review transactions");

    expect(tasks[4]?.pod.title).toBe("Approve supplier bill");
    expect(tasks[4]?.routePath).toBe("/bills");

    expect(tasks[5]?.pod.title).toBe("Send draft invoice");
    expect(tasks[5]?.routePath).toBe("/invoices");

    expect(tasks[6]?.pod.title).toBe("VAT return due");
    expect(tasks[6]?.pod.titleStatusPill).toBe("Review");
    expect(tasks[6]?.pod.subtitle).toContain("1 July – 30 September");
    expect(tasks[6]?.routePath).toBe("/vat");
  });

  it("fills the Overview Home rail with transaction review followed by two VAT tiles", () => {
    const rail = getBusinessFeedV2OverviewRailTasks();
    expect(rail).toHaveLength(BUSINESS_FEED_V2_OVERVIEW_RAIL_MAX);
    expect(rail.map((entry) => entry.pod.title)).toEqual([
      "Transaction review",
      "VAT Return due in 14 days",
      "MTD Income Tax quarterly update due in 7 days",
    ]);
    expect(rail.map((entry) => entry.pod.id)).toEqual([
      BUSINESS_FEED_V2_TRANSACTION_REVIEW_TASK_ID,
      "feed-vat-return-check-2",
      "feed-vat-return-check-3",
    ]);
    expect(rail[0]?.pod.titleStatusPill).toBe("Needs review");
    expect(rail[0]?.pod.ctaLabel).toBe("Yes, review transactions");
    expect(rail[0]?.routePath).toBe("/bank/transactions");
    expect(rail[1]?.pod.titleStatusPill).toBe("Needs review");
    expect(rail[1]?.pod.ctaLabel).toBe("Yes, review transactions");
    expect(rail[2]?.pod.titleStatusPill).toBe("Needs review");
    expect(rail[2]?.pod.subtitle).toContain("6 April – 5 July");
  });
});
