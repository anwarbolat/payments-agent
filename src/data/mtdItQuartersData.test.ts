import { describe, expect, it } from "vitest";
import {
  getCurrentMtdItQuarter,
  getMtdItQuarterById,
  getMtdItQuarters,
  getNextMtdItQuarterlyReturn,
  getTaxYearStartYear,
  isValueInMtdItQuarter,
} from "./mtdItQuartersData";

/** 9 September 2026 — inside the 2026/27 tax year's second quarter. */
const SEPTEMBER_2026 = new Date(2026, 8, 9);
/** 1 February 2027 — still 2026/27, but in the fourth quarter. */
const FEBRUARY_2027 = new Date(2027, 1, 1);

describe("MTD IT quarters", () => {
  it("runs the tax year from 6 April", () => {
    expect(getTaxYearStartYear(SEPTEMBER_2026)).toBe(2026);
    expect(getTaxYearStartYear(FEBRUARY_2027)).toBe(2026);
    expect(getTaxYearStartYear(new Date(2026, 3, 5))).toBe(2025);
  });

  it("uses the standard quarterly periods", () => {
    expect(getMtdItQuarters(SEPTEMBER_2026).map((quarter) => quarter.label)).toEqual([
      "Quarter 1: 6 Apr - 5 Jul",
      "Quarter 2: 6 Jul - 5 Oct",
      "Quarter 3: 6 Oct - 5 Jan",
      "Quarter 4: 6 Jan - 5 Apr",
    ]);
    expect(getMtdItQuarters(SEPTEMBER_2026).map((quarter) => quarter.periodLabel)).toEqual([
      "6 Apr – 5 Jul 2026",
      "6 Jul – 5 Oct 2026",
      "6 Oct – 5 Jan 2027",
      "6 Jan – 5 Apr 2027",
    ]);
  });

  it("labels the tax year and the quarterly update deadline", () => {
    const [first] = getMtdItQuarters(SEPTEMBER_2026);
    expect(first.taxYearLabel).toBe("2026/27");
    expect(first.dueLabel).toBe("7 Aug 2026");
    expect(getMtdItQuarters(SEPTEMBER_2026).map((quarter) => quarter.dueLabel)).toEqual([
      "7 Aug 2026",
      "7 Nov 2026",
      "7 Feb 2027",
      "7 May 2027",
    ]);
  });

  it("finds the next upcoming quarterly update after earlier deadlines have passed", () => {
    const next = getNextMtdItQuarterlyReturn(SEPTEMBER_2026);
    expect(next?.quarter.shortLabel).toBe("Q2");
    expect(next?.quarter.dueLabel).toBe("7 Nov 2026");
    expect(next?.daysUntilDue).toBe(59);
  });

  it("uses the still-open Q1 deadline while that update is upcoming", () => {
    const midJuly = new Date(2026, 6, 20);
    const next = getNextMtdItQuarterlyReturn(midJuly);
    expect(next?.quarter.shortLabel).toBe("Q1");
    expect(next?.quarter.dueLabel).toBe("7 Aug 2026");
    expect(next?.daysUntilDue).toBe(18);
  });

  it("opens on the quarter today falls inside", () => {
    expect(getCurrentMtdItQuarter(SEPTEMBER_2026).shortLabel).toBe("Q2");
    expect(getCurrentMtdItQuarter(FEBRUARY_2027).shortLabel).toBe("Q4");
  });

  it("includes both period end days when filtering", () => {
    const quarter = getMtdItQuarterById("2026-q2", SEPTEMBER_2026)!;

    expect(isValueInMtdItQuarter(new Date(2026, 6, 6).getTime(), quarter)).toBe(true);
    expect(isValueInMtdItQuarter(new Date(2026, 9, 5).getTime(), quarter)).toBe(true);
    expect(isValueInMtdItQuarter(new Date(2026, 6, 5).getTime(), quarter)).toBe(false);
    expect(isValueInMtdItQuarter(new Date(2026, 9, 6).getTime(), quarter)).toBe(false);
  });
});
