import { describe, expect, it } from "vitest";
import {
  buildDateRangeOptions,
  formatPeriodExample,
  formatQuarterExample,
  formatShortRange,
} from "./transactionsPageData";

describe("formatShortRange", () => {
  it("formats a single day", () => {
    const day = new Date(2026, 8, 29);
    expect(formatShortRange(day, day)).toBe("29 Sep");
  });

  it("formats a same-month span", () => {
    expect(formatShortRange(new Date(2026, 8, 21), new Date(2026, 8, 27))).toBe(
      "21 - 27 Sep",
    );
  });

  it("formats a cross-month span in the same year", () => {
    expect(formatShortRange(new Date(2026, 8, 28), new Date(2026, 9, 4))).toBe(
      "28 Sep - 4 Oct",
    );
  });

  it("includes years when the span crosses a year boundary", () => {
    expect(formatShortRange(new Date(2026, 11, 28), new Date(2027, 0, 3))).toBe(
      "28 Dec 2026 - 3 Jan 2027",
    );
  });
});

describe("formatPeriodExample", () => {
  it("names a full calendar month with its year", () => {
    expect(
      formatPeriodExample(new Date(2026, 8, 1), new Date(2026, 8, 30)),
    ).toBe("Sep 2026");
  });
});

describe("formatQuarterExample", () => {
  it("names the months and year for a tax-year quarter", () => {
    expect(
      formatQuarterExample(new Date(2027, 0, 1), new Date(2027, 2, 31)),
    ).toBe("Jan - Mar 2027");
  });
});

describe("buildDateRangeOptions", () => {
  it("lists simple period filters without quarters or group separators", () => {
    const reference = new Date(2026, 8, 29);
    const options = buildDateRangeOptions(reference, "tax-year");

    expect(options.map((option) => option.value)).toEqual([
      "today",
      "this-week",
      "last-week",
      "this-month",
      "last-month",
      "last-90",
      "custom",
    ]);
    expect(options.every((option) => !option.startsGroup)).toBe(true);
    expect(options.find((option) => option.value === "this-month")?.text).toBe(
      "This month: Sep 2026",
    );
    expect(options.find((option) => option.value === "this-week")?.text).toBe(
      "This week: 28 Sep - 4 Oct",
    );
  });
});
