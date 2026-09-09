import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_HOME_FEED_FILTER_OPTIONS,
  ACCOUNTANT_HOME_FEED_TABS,
  ACCOUNTANT_HOME_PRIORITY_PODS,
  isAccountantHomePodVisibleForAreas,
  isAccountantHomePodVisibleForTab,
  type AccountantHomeFeedTabId,
} from "./accountantHomeFeedData";

describe("accountant Home For you cards", () => {
  it("uses the Accountants Vision practice cards in design order", () => {
    expect(ACCOUNTANT_HOME_PRIORITY_PODS.map((pod) => pod.title)).toEqual([
      "MTD for Income Tax Update",
      "Weekly Copilot transaction review",
      "HMRC Authorisation expired for 3 clients",
      "Mitchell & Co bank feed disconnected",
      "8 Files received from 5 clients",
      "17 Quarterly submissions have been approved by clients and are ready for submission",
      "Taylor Property Group signed their engagement letter and proposal",
      "Wilson Engineering Ltd accepted a Year-End Accounts and Corporation Tax proposal.",
      "12 clients have bank feeds that will expire within the next 30 days",
    ]);
  });

  it("gives every card a stable id and call to action", () => {
    ACCOUNTANT_HOME_PRIORITY_PODS.forEach((pod) => {
      expect(pod.id).toBeTruthy();
      expect(pod.ctaLabel.length).toBeGreaterThan(0);
      expect(pod.ctaPrompt.length).toBeGreaterThan(0);
    });
    expect(new Set(ACCOUNTANT_HOME_PRIORITY_PODS.map((pod) => pod.id)).size).toBe(
      ACCOUNTANT_HOME_PRIORITY_PODS.length,
    );
  });

  it("matches the design call-to-action labels", () => {
    expect(ACCOUNTANT_HOME_PRIORITY_PODS.map((pod) => pod.ctaLabel)).toEqual([
      "View MTD Hub",
      "View Summary",
      "Request re-authorisation",
      "Reconnect bank feed",
      "Review submitted files",
      "Review submissions",
      "View client record",
      "Review tasks",
      "View impacted clients",
    ]);
  });

  it("hides the time estimate on the files received card", () => {
    const filesPod = ACCOUNTANT_HOME_PRIORITY_PODS.find(
      (pod) => pod.id === "accountant-files-received",
    );
    expect(filesPod?.showTimeEstimate).toBe(false);
  });
});

describe("accountant Home For you tabs", () => {
  it("uses the Accountants Vision tab labels in design order", () => {
    expect(ACCOUNTANT_HOME_FEED_TABS.map((tab) => tab.label)).toEqual([
      "All",
      "Client collaboration",
      "Compliance & Tax",
      "Bookkeeping",
      "Payroll",
      "Client engagement",
      "Advisory",
    ]);
  });

  it("shows every card on All", () => {
    ACCOUNTANT_HOME_PRIORITY_PODS.forEach((pod) => {
      expect(isAccountantHomePodVisibleForTab(pod.id ?? pod.title, "all")).toBe(true);
    });
  });

  it("filters cards to the selected practice area", () => {
    const visibleIds = (tabId: AccountantHomeFeedTabId) =>
      ACCOUNTANT_HOME_PRIORITY_PODS.filter((pod) =>
        isAccountantHomePodVisibleForTab(pod.id ?? pod.title, tabId),
      ).map((pod) => pod.id);

    expect(visibleIds("client-collaboration")).toEqual(["accountant-files-received"]);
    expect(visibleIds("compliance-tax")).toEqual([
      "accountant-mtd-update",
      "accountant-hmrc-authorisation",
      "accountant-quarterly-submissions",
    ]);
    expect(visibleIds("bookkeeping")).toEqual([
      "accountant-weekly-transaction-review",
      "accountant-mitchell-bank-feed",
      "accountant-bank-feeds-expiring",
    ]);
    expect(visibleIds("client-engagement")).toEqual([
      "accountant-taylor-engagement",
      "accountant-wilson-year-end",
    ]);
    expect(visibleIds("payroll")).toEqual([]);
    expect(visibleIds("advisory")).toEqual([]);
  });

  it("exposes the same practice areas in the filter dropdown", () => {
    expect(ACCOUNTANT_HOME_FEED_FILTER_OPTIONS).toEqual(
      ACCOUNTANT_HOME_FEED_TABS.map(({ id, label }) => ({ id, label })),
    );
  });
});

describe("accountant Home For you area filter", () => {
  it("shows every card when All is selected", () => {
    const selected = new Set(["all"]);
    ACCOUNTANT_HOME_PRIORITY_PODS.forEach((pod) => {
      expect(isAccountantHomePodVisibleForAreas(pod.id ?? pod.title, selected)).toBe(true);
    });
  });

  it("hides everything when no areas are selected", () => {
    expect(
      isAccountantHomePodVisibleForAreas("accountant-mtd-update", new Set()),
    ).toBe(false);
  });

  it("shows cards that match any selected practice area", () => {
    const selected = new Set(["bookkeeping", "client-engagement"]);
    expect(isAccountantHomePodVisibleForAreas("accountant-mitchell-bank-feed", selected)).toBe(
      true,
    );
    expect(isAccountantHomePodVisibleForAreas("accountant-taylor-engagement", selected)).toBe(
      true,
    );
    expect(isAccountantHomePodVisibleForAreas("accountant-mtd-update", selected)).toBe(false);
  });
});
