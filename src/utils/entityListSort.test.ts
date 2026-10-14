import { describe, expect, it } from "vitest";
import { CUSTOMERS_PAGE_CONFIG } from "../data/entityListPagesData";
import { compareEntityListRows, initialSortDirection } from "./entityListSort";

const rows = CUSTOMERS_PAGE_CONFIG.rows;

function sorted(columnId: string, direction: "asc" | "desc") {
  return [...rows].sort((left, right) => compareEntityListRows(left, right, columnId, direction));
}

describe("customer list sorting", () => {
  it("starts names and dates ascending, and amounts descending", () => {
    expect(initialSortDirection("text")).toBe("asc");
    expect(initialSortDirection("date")).toBe("asc");
    expect(initialSortDirection("number")).toBe("desc");
  });

  it("sorts customers A to Z by name", () => {
    const names = sorted("customer", "asc").map((row) => row.cells.customer);
    const expected = [...names].sort((left, right) => left.localeCompare(right, "en-GB"));
    expect(names).toEqual(expected);
  });

  it("sorts outstanding by the amount, not the £ text", () => {
    const amounts = sorted("outstanding", "desc").map((row) => row.sortValues?.outstanding);
    const numeric = amounts.filter((amount): amount is number => typeof amount === "number");
    expect(numeric).toEqual([...numeric].sort((left, right) => right - left));
    expect(numeric[0]).toBeGreaterThan(numeric[numeric.length - 1]);
  });

  it("keeps customers with no invoice at the bottom of the date column", () => {
    const byDate = sorted("lastInvoice", "desc");
    const missing = byDate.filter((row) => row.sortValues?.lastInvoice == null);
    expect(missing.length).toBeGreaterThan(0);
    expect(byDate.slice(-missing.length).every((row) => row.sortValues?.lastInvoice == null)).toBe(
      true,
    );

    const oldestFirst = sorted("lastInvoice", "asc");
    expect(oldestFirst.at(-1)?.sortValues?.lastInvoice).toBeNull();
    const dated = oldestFirst.filter((row) => typeof row.sortValues?.lastInvoice === "number");
    const times = dated.map((row) => row.sortValues?.lastInvoice as number);
    expect(times).toEqual([...times].sort((left, right) => left - right));
  });
});
