import { describe, expect, it, vi } from "vitest";
import { searchCompaniesHouse } from "./companiesHouseSearch";
import { ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE } from "./companiesHouseData";

describe("searchCompaniesHouse", () => {
  it("returns the demo profile for a non-empty query", async () => {
    vi.useFakeTimers();
    const promise = searchCompaniesHouse("Rose & Rye Bakery Ltd");
    await vi.runAllTimersAsync();
    await expect(promise).resolves.toEqual(ROSE_AND_RYE_COMPANIES_HOUSE_PROFILE);
    vi.useRealTimers();
  });

  it("returns null for an empty query", async () => {
    await expect(searchCompaniesHouse("   ")).resolves.toBeNull();
  });
});
