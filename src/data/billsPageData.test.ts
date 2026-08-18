import { describe, expect, it } from "vitest";
import {
  BILLS_LIST,
  BILLS_LIST_PAGE_SIZE,
  BILLS_LIST_TAB_IDS,
  formatBillGbp,
  getBillsForTab,
} from "./billsPageData";

describe("Bills listing data", () => {
  it("provides pagination-sized records for every non-overview tab", () => {
    BILLS_LIST_TAB_IDS.forEach((tabId) => {
      expect(getBillsForTab(tabId).length).toBeGreaterThan(BILLS_LIST_PAGE_SIZE);
    });
  });

  it("keeps bill identifiers unique and monetary values valid", () => {
    expect(new Set(BILLS_LIST.map((bill) => bill.id)).size).toBe(BILLS_LIST.length);

    BILLS_LIST.forEach((bill) => {
      expect(bill.totalGbp).toBeGreaterThan(0);
      expect(formatBillGbp(bill.totalGbp)).toMatch(/^£[\d,]+\.\d{2}$/);
    });
  });

  it("includes workflow-specific metadata", () => {
    expect(getBillsForTab("for-approval").every((bill) => bill.approvalOwner)).toBe(true);
    expect(getBillsForTab("history").every((bill) => bill.paidDate)).toBe(true);
  });
});
