import { describe, expect, it } from "vitest";
import {
  CUSTOMER_PORTFOLIO_TAB_ORDER,
  getCustomerListPortfolioSummary,
  getCustomerPortfolioTabIds,
} from "./customerListSummary";
import { CUSTOMER_RECORDS } from "./customerDetailData";
import { OPEN_CUSTOMER_QUOTES } from "./customerQuotesData";
import { INVOICE_LIST } from "./invoicesPageData";

describe("getCustomerListPortfolioSummary", () => {
  it("returns five receivables stages in funnel order", () => {
    const segments = getCustomerListPortfolioSummary();
    expect(segments.map((segment) => segment.id)).toEqual(CUSTOMER_PORTFOLIO_TAB_ORDER);
  });

  it("matches open quote totals", () => {
    const quotes = getCustomerListPortfolioSummary().find((segment) => segment.id === "quotes");
    const expectedPence = OPEN_CUSTOMER_QUOTES.reduce((total, quote) => total + quote.totalPence, 0);
    expect(quotes?.amountPence).toBe(expectedPence);
    expect(quotes?.caption).toMatch(/quotes$/);
  });

  it("matches draft invoice totals from the workspace list", () => {
    const drafts = getCustomerListPortfolioSummary().find((segment) => segment.id === "drafts");
    const workspaceDrafts = INVOICE_LIST.filter((invoice) => invoice.status === "drafts");
    const expectedPence = workspaceDrafts.reduce(
      (total, invoice) => total + Math.round(invoice.totalGbp * 100),
      0,
    );
    expect(drafts?.amountPence).toBe(expectedPence);
    expect(drafts?.caption).toMatch(/draft invoices$/);
  });
});

describe("getCustomerPortfolioTabIds", () => {
  it("includes quotes when the customer has an open quote", () => {
    const belmont = CUSTOMER_RECORDS.find((customer) => customer.id === "cus-14");
    expect(belmont).toBeDefined();
    expect(getCustomerPortfolioTabIds(belmont!)).toContain("quotes");
  });
});
