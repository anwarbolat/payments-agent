import { describe, expect, it } from "vitest";
import {
  ACCOUNTANT_CLIENT_SUMMARY_SECTIONS,
  ACCOUNTANT_PRACTICE_CLIENTS,
  countPracticeClientsByKind,
  countPracticeClientsByView,
  getAccountantClientListPath,
  isAccountantClientListView,
} from "./accountantPracticeClientsData";
import { ACCOUNTANT_CLIENTS } from "./accountantClientsData";
import { ENTITY_LIST_PAGE_SIZE } from "./entityListPagesData";

describe("accountant practice client list", () => {
  it("keeps nav clients inside the practice list with matching ids", () => {
    const practiceIds = new Set(ACCOUNTANT_PRACTICE_CLIENTS.map((client) => client.id));
    ACCOUNTANT_CLIENTS.forEach((client) => {
      expect(practiceIds.has(client.id)).toBe(true);
    });
  });

  it("uses unique ids and realistic practice names", () => {
    const ids = ACCOUNTANT_PRACTICE_CLIENTS.map((client) => client.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ACCOUNTANT_PRACTICE_CLIENTS.map((client) => client.name)).toContain("Rose & Rye Bakery Ltd");
  });

  it("matches the Home Summary counts for the nav client list", () => {
    expect(countPracticeClientsByKind("client")).toBe(ACCOUNTANT_CLIENTS.length);
    expect(countPracticeClientsByKind("prospect")).toBe(4);
    expect(countPracticeClientsByView("critical")).toBe(3);
    expect(countPracticeClientsByView("needs-attention")).toBe(4);
    expect(countPracticeClientsByView("at-risk")).toBe(1);
    expect(countPracticeClientsByView("on-track")).toBe(0);
    expect(countPracticeClientsByView("overdue")).toBe(1);
    expect(countPracticeClientsByView("blocked")).toBe(3);
    expect(countPracticeClientsByView("due-this-week")).toBe(4);
    expect(countPracticeClientsByView("awaiting-review")).toBe(0);
    expect(countPracticeClientsByView("awaiting-client")).toBe(0);
    expect(countPracticeClientsByView("mtd-q1-reports")).toBe(8);
    expect(countPracticeClientsByView("vat-returns")).toBe(0);
    expect(countPracticeClientsByView("payroll-submissions")).toBe(0);
  });

  it("has enough rows to demonstrate pagination on the unfiltered list", () => {
    expect(ACCOUNTANT_PRACTICE_CLIENTS.length).toBeGreaterThan(ENTITY_LIST_PAGE_SIZE);
  });

  it("builds client-list urls for Summary links", () => {
    expect(isAccountantClientListView("critical")).toBe(true);
    expect(isAccountantClientListView("unknown")).toBe(false);
    expect(getAccountantClientListPath("critical")).toBe("/clients?view=critical");
    expect(ACCOUNTANT_CLIENT_SUMMARY_SECTIONS).toHaveLength(3);
  });
});
