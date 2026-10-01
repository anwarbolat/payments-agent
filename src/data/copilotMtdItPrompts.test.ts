import { describe, expect, it } from "vitest";
import {
  buildNextQuarterlyReturnDueContent,
  getNextQuarterlyReturnNavigationLink,
  isNextQuarterlyReturnDuePrompt,
} from "./copilotMtdItPrompts";
import { getNextMtdItQuarterlyReturn } from "./mtdItQuartersData";

describe("isNextQuarterlyReturnDuePrompt", () => {
  it("matches common due-date questions", () => {
    expect(isNextQuarterlyReturnDuePrompt("When is my next quarterly return due?")).toBe(true);
    expect(isNextQuarterlyReturnDuePrompt("When's my next quarterly update")).toBe(true);
    expect(isNextQuarterlyReturnDuePrompt("When is the next MTD quarterly return due")).toBe(
      true,
    );
    expect(isNextQuarterlyReturnDuePrompt("How many days until my next quarterly return?")).toBe(
      true,
    );
  });

  it("ignores unrelated prompts", () => {
    expect(isNextQuarterlyReturnDuePrompt("Go to income tax")).toBe(false);
    expect(isNextQuarterlyReturnDuePrompt("Create a customer called Matt Jones")).toBe(false);
    expect(isNextQuarterlyReturnDuePrompt("When is my invoice due?")).toBe(false);
  });
});

describe("buildNextQuarterlyReturnDueContent", () => {
  it("includes the due date, days remaining, and period covered", () => {
    const next = getNextMtdItQuarterlyReturn(new Date(2026, 8, 9))!;
    const content = buildNextQuarterlyReturnDueContent(next);

    expect(content).toContain("7 Nov 2026");
    expect(content).toContain("59 days from today");
    expect(content).toContain("Quarter 2");
    expect(content).toContain("2026/27");
    expect(content).toContain("6 Jul – 5 Oct 2026");
  });
});

describe("getNextQuarterlyReturnNavigationLink", () => {
  it("points at Income Tax without implying auto-navigation", () => {
    expect(getNextQuarterlyReturnNavigationLink()).toEqual({
      title: "View quarterly return",
      path: "/tax/income-tax",
    });
  });
});
