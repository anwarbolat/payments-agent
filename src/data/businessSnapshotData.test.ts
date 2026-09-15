import { describe, expect, it } from "vitest";
import { formatDDMMMYYYY, mockAddDays, mockNow } from "../utils/mockDates";
import { ROSE_AND_RYE_BUSINESS_HEALTH } from "./businessHealthData";
import {
  BUSINESS_SNAPSHOT_CASH_FORECAST,
  BUSINESS_SNAPSHOT_CASH_IN_OUT,
  BUSINESS_SNAPSHOT_MONEY_IN,
  BUSINESS_SNAPSHOT_MONEY_OUT,
} from "./businessSnapshotData";

function parseGbp(value: string): number {
  return Number.parseFloat(value.replace(/[£,]/g, ""));
}

describe("business snapshot mock data", () => {
  it("keeps the forecast summary aligned with the plotted balances", () => {
    const forecastPoints = BUSINESS_SNAPSHOT_CASH_FORECAST.series[0].data;
    const lowPoint = forecastPoints.reduce((lowest, point) =>
      point.y < lowest.y ? point : lowest,
    );
    const lowPointMatch = /^\+(\d+)d$/.exec(String(lowPoint.x));
    const lowPointDays = lowPoint.x === "Now" ? 0 : Number(lowPointMatch?.[1] ?? 0);

    expect(BUSINESS_SNAPSHOT_CASH_FORECAST.currentBalance).toBe(forecastPoints[0].y);
    expect(BUSINESS_SNAPSHOT_CASH_FORECAST.outlookBalance).toBe(forecastPoints.at(-1)?.y);
    expect(BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.amount).toBe(lowPoint.y);
    expect(BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.date).toBe(
      formatDDMMMYYYY(mockAddDays(mockNow(), lowPointDays)),
    );
  });

  it("reconciles cash in and out totals with monthly bars", () => {
    const cashInTotal = BUSINESS_SNAPSHOT_CASH_IN_OUT.months.reduce(
      (total, month) => total + month.cashIn,
      0,
    );
    const cashOutTotal = BUSINESS_SNAPSHOT_CASH_IN_OUT.months.reduce(
      (total, month) => total + month.cashOut,
      0,
    );

    expect(BUSINESS_SNAPSHOT_CASH_IN_OUT.cashInTotal).toBe(cashInTotal);
    expect(BUSINESS_SNAPSHOT_CASH_IN_OUT.cashOutTotal).toBe(cashOutTotal);
    expect(BUSINESS_SNAPSHOT_CASH_IN_OUT.difference).toBe(cashInTotal - cashOutTotal);
    expect(BUSINESS_SNAPSHOT_CASH_IN_OUT.cashInTotal).toBeCloseTo(26_121.17, 2);
    expect(BUSINESS_SNAPSHOT_CASH_IN_OUT.cashOutTotal).toBeCloseTo(35_065.88, 2);
    expect(BUSINESS_SNAPSHOT_CASH_IN_OUT.difference).toBeCloseTo(-8_944.71, 2);
  });

  it("reconciles receivables ageing with total receivables", () => {
    const ageingTotal = BUSINESS_SNAPSHOT_MONEY_IN.ageing.reduce(
      (total, bar) => total + bar.amount,
      0,
    );

    expect(BUSINESS_SNAPSHOT_MONEY_IN.totalReceivables).toBe(ageingTotal);
  });

  it("reconciles payment due buckets with the 30-day total", () => {
    const dueTotal = BUSINESS_SNAPSHOT_MONEY_OUT.dueBuckets.reduce(
      (total, bar) => total + bar.amount,
      0,
    );

    expect(BUSINESS_SNAPSHOT_MONEY_OUT.dueIn30Days).toBe(dueTotal);
  });

  it("aligns cash, receivables, and payables with the daily briefing", () => {
    const briefingCash = ROSE_AND_RYE_BUSINESS_HEALTH.bankAccounts.reduce(
      (total, account) => total + account.balanceValue,
      0,
    );

    expect(BUSINESS_SNAPSHOT_CASH_FORECAST.currentBalance).toBe(briefingCash);
    expect(BUSINESS_SNAPSHOT_MONEY_IN.totalReceivables).toBe(
      parseGbp(ROSE_AND_RYE_BUSINESS_HEALTH.totalReceivable),
    );
    expect(BUSINESS_SNAPSHOT_MONEY_OUT.dueBuckets.find(({ id }) => id === "next-7")?.amount).toBe(
      parseGbp(ROSE_AND_RYE_BUSINESS_HEALTH.totalPayablesDueSoon),
    );
    expect(BUSINESS_SNAPSHOT_MONEY_OUT.nextLargeOutgoing.amount).toBe(
      parseGbp(ROSE_AND_RYE_BUSINESS_HEALTH.vatNetDue),
    );
    expect(BUSINESS_SNAPSHOT_MONEY_IN.topDebtors.map(({ name }) => name)).toEqual([
      "Savory Sweets",
      "Whisk & Whip",
      "The Cookie Jar",
    ]);
  });
});
